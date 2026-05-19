'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { api } from '@/lib/api'
import { RegisterSchema, type RegisterDto } from '@libertin/types'

export default function RegisterPage() {
  const router = useRouter()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<RegisterDto>({ resolver: zodResolver(RegisterSchema) })

  async function onSubmit(data: RegisterDto) {
    const res = await api.post('/auth/register', data)
    if ('error' in res) {
      setError('root', { message: 'Registrace selhala. Zkuste znovu.' })
      return
    }
    router.push('/login?registered=1')
  }

  return (
    <>
      <h1 className="text-2xl font-bold mb-6">Registrace</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <input
          {...register('email')}
          type="email"
          placeholder="E-mail"
          className="w-full bg-[var(--color-surface-raised)] border border-[var(--color-border)] rounded-[var(--radius-sm)] px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-accent)]"
        />
        <input
          {...register('username')}
          placeholder="Přezdívka"
          className="w-full bg-[var(--color-surface-raised)] border border-[var(--color-border)] rounded-[var(--radius-sm)] px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-accent)]"
        />
        <input
          {...register('password')}
          type="password"
          placeholder="Heslo (min. 8 znaků, 1 velké, 1 číslice)"
          className="w-full bg-[var(--color-surface-raised)] border border-[var(--color-border)] rounded-[var(--radius-sm)] px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-accent)]"
        />
        <input
          {...register('birthDate')}
          type="date"
          className="w-full bg-[var(--color-surface-raised)] border border-[var(--color-border)] rounded-[var(--radius-sm)] px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-accent)]"
        />
        <label className="flex items-center gap-2 text-sm text-[var(--color-muted)]">
          <input type="checkbox" {...register('isAdult')} className="accent-[var(--color-accent)]" />
          Potvrzuji, že mám 18 let a více
        </label>
        <label className="flex items-center gap-2 text-sm text-[var(--color-muted)]">
          <input type="checkbox" {...register('agreedToTerms')} className="accent-[var(--color-accent)]" />
          Souhlasím s podmínkami použití
        </label>
        {errors.root && <p className="text-red-400 text-sm">{errors.root.message}</p>}
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-50 text-white font-semibold py-2.5 rounded-[var(--radius-sm)] transition-colors"
        >
          {isSubmitting ? 'Registruji...' : 'Zaregistrovat se'}
        </button>
      </form>
      <p className="text-sm text-[var(--color-muted)] mt-6 text-center">
        Máte účet?{' '}
        <Link href="/login" className="text-[var(--color-accent)] hover:underline">
          Přihlásit se
        </Link>
      </p>
    </>
  )
}
