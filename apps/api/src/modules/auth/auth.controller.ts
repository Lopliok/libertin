import { Controller, Post, Body, HttpCode, HttpStatus, Get, Query, Res, Req } from '@nestjs/common'
import { FastifyReply, FastifyRequest } from 'fastify'
import { AuthService } from './auth.service'
import { ZodValidationPipe } from '@/common/pipes/zod-validation.pipe'
import { Public } from '@/common/decorators/public.decorator'
import { CurrentUser, JwtPayload } from '@/common/decorators/current-user.decorator'
import {
  RegisterSchema,
  LoginSchema,
  ForgotPasswordSchema,
  ResetPasswordSchema,
  Enable2FASchema,
  type RegisterDto,
  type LoginDto,
  type ForgotPasswordDto,
  type ResetPasswordDto,
  type Enable2FADto,
} from '@libertin/types'

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env['NODE_ENV'] === 'production',
  path: '/',
}


@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  register(@Body(new ZodValidationPipe(RegisterSchema)) dto: RegisterDto) {
    return this.authService.register(dto)
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body(new ZodValidationPipe(LoginSchema)) dto: LoginDto,
    @Res({ passthrough: true }) res: FastifyReply,
  ) {
    const result = await this.authService.login(dto)
    if ('requires2FA' in result) return result
    res.setCookie('access_token', result.accessToken, { ...COOKIE_OPTS, maxAge: 15 * 60 })
    res.setCookie('refresh_token', result.refreshToken, { ...COOKIE_OPTS, maxAge: 7 * 24 * 3600 })
    return { user: result.user }
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Req() req: FastifyRequest, @Res({ passthrough: true }) res: FastifyReply) {
    const token = (req.cookies as Record<string, string>)['refresh_token']
    const result = await this.authService.refresh(token ?? '')
    res.setCookie('access_token', result.accessToken, { ...COOKIE_OPTS, maxAge: 15 * 60 })
    res.setCookie('refresh_token', result.refreshToken, { ...COOKIE_OPTS, maxAge: 7 * 24 * 3600 })
    return { user: result.user }
  }

  @Public()
  @Get('verify-email')
  verifyEmail(@Query('token') token: string) {
    return this.authService.verifyEmail(token)
  }

  @Public()
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  forgotPassword(@Body(new ZodValidationPipe(ForgotPasswordSchema)) dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto.email)
  }

  @Public()
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  resetPassword(@Body(new ZodValidationPipe(ResetPasswordSchema)) dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto)
  }

  @Post('2fa/setup')
  setup2FA(@CurrentUser() user: JwtPayload) {
    return this.authService.setup2FA(user.sub)
  }

  @Post('2fa/enable')
  @HttpCode(HttpStatus.OK)
  enable2FA(
    @CurrentUser() user: JwtPayload,
    @Body(new ZodValidationPipe(Enable2FASchema)) dto: Enable2FADto,
  ) {
    return this.authService.enable2FA(user.sub, dto.totpCode)
  }

  @Post('2fa/disable')
  @HttpCode(HttpStatus.OK)
  disable2FA(@CurrentUser() user: JwtPayload) {
    return this.authService.disable2FA(user.sub)
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(
    @CurrentUser() user: JwtPayload,
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) res: FastifyReply,
  ) {
    const refreshToken = (req.cookies as Record<string, string>)['refresh_token']
    await this.authService.logout(user.sub, refreshToken)
    res.clearCookie('access_token', { path: '/' })
    res.clearCookie('refresh_token', { path: '/' })
  }

  @Get('me')
  me(@CurrentUser() user: JwtPayload) {
    return user
  }
}
