import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { ConfigService } from '@nestjs/config'
import * as bcrypt from 'bcryptjs'
import { authenticator } from 'otplib'
import * as QRCode from 'qrcode'
import { UsersService } from '../users/users.service'
import type { RegisterDto, LoginDto, ResetPasswordDto } from '@libertin/types'

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const birthDate = new Date(dto.birthDate)
    const age = Math.floor((Date.now() - birthDate.getTime()) / (365.25 * 24 * 3600 * 1000))
    if (age < 18) throw new BadRequestException('Musíte mít alespoň 18 let')

    const existing = await this.usersService.findByEmail(dto.email)
    if (existing) throw new ConflictException('Email je již použit')

    const usernameTaken = await this.usersService.findByUsername(dto.username)
    if (usernameTaken) throw new ConflictException('Přezdívka je již použita')

    const passwordHash = await bcrypt.hash(dto.password, 12)
    const user = await this.usersService.create({
      email: dto.email,
      username: dto.username,
      passwordHash,
      birthDate,
    })

    return { message: 'Registrace úspěšná. Zkontrolujte email pro ověření.', userId: user.id }
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email)
    if (!user) throw new UnauthorizedException('Nesprávné přihlašovací údaje')

    const passwordValid = await bcrypt.compare(dto.password, user.passwordHash)
    if (!passwordValid) throw new UnauthorizedException('Nesprávné přihlašovací údaje')

    if (user.status === 'banned') throw new UnauthorizedException('Účet byl zablokován')
    if (user.status === 'pending') throw new UnauthorizedException('Email není ověřen')

    if (user.twoFactorEnabled) {
      if (!dto.totpCode) return { requires2FA: true }
      const valid = authenticator.verify({ token: dto.totpCode, secret: user.twoFactorSecret! })
      if (!valid) throw new UnauthorizedException('Neplatný 2FA kód')
    }

    return this.generateTokens(user.id, user.email, user.role)
  }

  async setup2FA(userId: string) {
    const secret = authenticator.generateSecret()
    const user = await this.usersService.findById(userId)
    const otpAuthUrl = authenticator.keyuri(user!.email, 'Libertin', secret)
    const qrCode = await QRCode.toDataURL(otpAuthUrl)

    await this.usersService.setTwoFactorSecret(userId, secret)
    return { qrCode, secret }
  }

  async enable2FA(userId: string, totpCode: string) {
    const user = await this.usersService.findById(userId)
    if (!user?.twoFactorSecret) throw new BadRequestException('Nejdříve nastavte 2FA')

    const valid = authenticator.verify({ token: totpCode, secret: user.twoFactorSecret })
    if (!valid) throw new UnauthorizedException('Neplatný kód')

    await this.usersService.enableTwoFactor(userId, true)
    return { message: '2FA bylo aktivováno' }
  }

  async disable2FA(userId: string) {
    await this.usersService.enableTwoFactor(userId, false)
    return { message: '2FA bylo deaktivováno' }
  }

  async forgotPassword(email: string) {
    await this.usersService.createPasswordResetToken(email)
    return { message: 'Pokud email existuje, byl odeslán odkaz pro obnovu hesla' }
  }

  async resetPassword(dto: ResetPasswordDto) {
    const user = await this.usersService.findByResetToken(dto.token)
    if (!user) throw new BadRequestException('Neplatný nebo expirovaný token')

    const passwordHash = await bcrypt.hash(dto.password, 12)
    await this.usersService.updatePassword(user.id, passwordHash)
    return { message: 'Heslo bylo změněno' }
  }

  async logout(userId: string) {
    await this.usersService.revokeAllRefreshTokens(userId)
  }

  private generateTokens(userId: string, email: string, role: string) {
    const payload = { sub: userId, email, role }
    return {
      accessToken: this.jwtService.sign(payload),
      refreshToken: this.jwtService.sign(payload, {
        secret: this.config.get<string>('jwt.refreshSecret'),
        expiresIn: 60 * 60 * 24 * 7, // 7 days in seconds
      }),
    }
  }
}
