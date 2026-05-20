'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { api } from '@/lib/api'
import { LoginSchema, type LoginDto } from '@libertin/types'
import { useAuthStore } from '@/lib/stores/auth.store'

export default function LoginPage() {
  const router = useRouter()
  const setUser = useAuthStore((s) => s.setUser)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<LoginDto>({ resolver: zodResolver(LoginSchema) })

  async function onSubmit(data: LoginDto) {
    const res = await api.post<{ user: { id: string; email: string; username: string; role: string } }>('/auth/login', data)
    if ('error' in res) {
      setError('root', { message: 'Nesprávný e-mail nebo heslo.' })
      return
    }
    setUser(res.user)
    router.push('/feed')
  }

  return (
    <>
      <div className="flex gap-1 mb-7 bg-[var(--color-surface-raised)] rounded-lg p-1">
        <span className="flex-1 text-center py-2 text-sm font-semibold bg-[var(--color-background)] rounded-md text-[var(--color-foreground)] shadow-sm">
          Přihlášení
        </span>
        <Link
          href="/register"
          className="flex-1 text-center py-2 text-sm text-[var(--color-muted)] hover:text-[var(--color-foreground)] transition-colors rounded-md"
        >
          Registrace
        </Link>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
        <div>
          <input
            {...register('email')}
            type="email"
            placeholder="E-mail"
            autoComplete="email"
            className="w-full bg-[var(--color-surface-raised)] border border-[var(--color-border)] rounded-[var(--radius-md)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--color-accent)] transition-colors"
          />
          {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <input
            {...register('password')}
            type="password"
            placeholder="Heslo"
            autoComplete="current-password"
            className="w-full bg-[var(--color-surface-raised)] border border-[var(--color-border)] rounded-[var(--radius-md)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--color-accent)] transition-colors"
          />
          {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
        </div>

        <div className="flex justify-end -mt-1">
          <Link href="/forgot-password" className="text-xs text-[var(--color-muted)] hover:text-[var(--color-accent)] transition-colors">
            Zapomenuté heslo?
          </Link>
        </div>

        {errors.root && (
          <div className="bg-red-950/40 border border-red-900/60 rounded-[var(--radius-md)] px-3 py-2.5">
            <p className="text-red-400 text-sm">{errors.root.message}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-50 text-white font-semibold py-3 rounded-[var(--radius-md)] transition-colors mt-1"
        >
          {isSubmitting ? 'Přihlašuji…' : 'Přihlásit se'}
        </button>
      </form>
    </>
  )
}
