import { Controller, Post, Body, HttpCode, HttpStatus, Get, UseGuards } from '@nestjs/common'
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
  login(@Body(new ZodValidationPipe(LoginSchema)) dto: LoginDto) {
    return this.authService.login(dto)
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
  logout(@CurrentUser() user: JwtPayload) {
    return this.authService.logout(user.sub)
  }

  @Get('me')
  me(@CurrentUser() user: JwtPayload) {
    return user
  }
}
