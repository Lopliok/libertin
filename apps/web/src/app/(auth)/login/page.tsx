'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { api } from '@/lib/api'
import { LoginSchema, type LoginDto } from '@libertin/types'
import { useAuthStore } from '@/lib/stores/auth.store'
import { useRouter } from 'next/navigation'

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
      setError('root', { message: res.error })
      return
    }
    setUser(res.user)
    router.push('/feed')
  }

  return (
    <>
      <h1 className="text-2xl font-bold mb-6 text-foreground">Přihlášení</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div>
          <input
            {...register('email')}
            type="email"
            placeholder="E-mail"
            className="w-full bg-surface-raised border border-border rounded-sm px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-accent"
          />
          {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <input
            {...register('password')}
            type="password"
            placeholder="Heslo"
            className="w-full bg-surface-raised border border-border rounded-sm px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-accent"
          />
          {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
        </div>
        {errors.root && <p className="text-red-400 text-sm">{errors.root.message}</p>}
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-accent hover:bg-accent-hover disabled:opacity-50 text-white font-semibold py-2.5 rounded-sm transition-colors"
        >
          {isSubmitting ? 'Přihlašuji...' : 'Přihlásit se'}
        </button>
      </form>
      <p className="text-sm text-muted mt-6 text-center">
        Nemáte účet?{' '}
        <Link href="/register" className="text-accent hover:underline">
          Zaregistrovat se
        </Link>
      </p>
    </>
  )
}
