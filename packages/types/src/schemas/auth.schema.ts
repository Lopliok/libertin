import { z } from 'zod'

export const RegisterSchema = z.object({
  email: z.string().email(),
  username: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/, 'Pouze písmena, číslice a podtržítko'),
  password: z
    .string()
    .min(8)
    .regex(/[A-Z]/, 'Alespoň jedno velké písmeno')
    .regex(/[0-9]/, 'Alespoň jedna číslice'),
  birthDate: z.string().date(),
  agreedToTerms: z.literal(true, { message: 'Musíte souhlasit s podmínkami' }),
  isAdult: z.literal(true, { message: 'Musíte potvrdit věk 18+' }),
})

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  totpCode: z.string().length(6).optional(),
})

export const ForgotPasswordSchema = z.object({
  email: z.string().email(),
})

export const ResetPasswordSchema = z.object({
  token: z.string(),
  password: z
    .string()
    .min(8)
    .regex(/[A-Z]/)
    .regex(/[0-9]/),
})

export const Enable2FASchema = z.object({
  totpCode: z.string().length(6),
})

export const VerifyEmailSchema = z.object({
  token: z.string().min(1),
})

export type RegisterDto = z.infer<typeof RegisterSchema>
export type LoginDto = z.infer<typeof LoginSchema>
export type ForgotPasswordDto = z.infer<typeof ForgotPasswordSchema>
export type ResetPasswordDto = z.infer<typeof ResetPasswordSchema>
export type Enable2FADto = z.infer<typeof Enable2FASchema>
export type VerifyEmailDto = z.infer<typeof VerifyEmailSchema>
