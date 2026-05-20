'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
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
      setError('root', { message: 'Registrace selhala. E-mail nebo přezdívka je již obsazena.' })
      return
    }
    router.push('/login?registered=1')
  }

  const inputClass = 'w-full bg-[var(--color-surface-raised)] border border-[var(--color-border)] rounded-[var(--radius-md)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--color-accent)] transition-colors'

  return (
    <>
      <div className="flex gap-1 mb-7 bg-[var(--color-surface-raised)] rounded-lg p-1">
        <Link
          href="/login"
          className="flex-1 text-center py-2 text-sm text-[var(--color-muted)] hover:text-[var(--color-foreground)] transition-colors rounded-md"
        >
          Přihlášení
        </Link>
        <span className="flex-1 text-center py-2 text-sm font-semibold bg-[var(--color-background)] rounded-md text-[var(--color-foreground)] shadow-sm">
          Registrace
        </span>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
        <div>
          <input {...register('email')} type="email" placeholder="E-mail" autoComplete="email" className={inputClass} />
          {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <input {...register('username')} placeholder="Přezdívka" autoComplete="username" className={inputClass} />
          {errors.username && <p className="text-red-400 text-xs mt-1">{errors.username.message}</p>}
        </div>
        <div>
          <input
            {...register('password')}
            type="password"
            placeholder="Heslo (min. 8 znaků, 1 velké, 1 číslice)"
            autoComplete="new-password"
            className={inputClass}
          />
          {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
        </div>
        <div>
          <label className="block text-xs text-[var(--color-muted)] mb-1.5">Datum narození</label>
          <input {...register('birthDate')} type="date" className={inputClass} />
          {errors.birthDate && <p className="text-red-400 text-xs mt-1">{errors.birthDate.message}</p>}
        </div>

        <label className="flex items-start gap-3 text-sm text-[var(--color-muted)] cursor-pointer">
          <input type="checkbox" {...register('isAdult')} className="mt-0.5" />
          <span>Potvrzuji, že jsem starší 18 let</span>
        </label>
        {errors.isAdult && <p className="text-red-400 text-xs -mt-2">{errors.isAdult.message}</p>}

        <label className="flex items-start gap-3 text-sm text-[var(--color-muted)] cursor-pointer">
          <input type="checkbox" {...register('agreedToTerms')} className="mt-0.5" />
          <span>
            Souhlasím s{' '}
            <Link href="/terms" className="text-[var(--color-accent)] hover:underline">
              podmínkami použití
            </Link>
          </span>
        </label>
        {errors.agreedToTerms && <p className="text-red-400 text-xs -mt-2">{errors.agreedToTerms.message}</p>}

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
          {isSubmitting ? 'Registruji…' : 'Zaregistrovat se'}
        </button>
      </form>
    </>
  )
}
