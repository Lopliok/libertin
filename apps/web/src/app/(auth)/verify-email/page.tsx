'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { api } from '@/lib/api'

function VerifyEmailContent() {
  const params = useSearchParams()
  const router = useRouter()
  const [status, setStatus] = useState<'loading' | 'ok' | 'error'>('loading')

  useEffect(() => {
    const token = params.get('token')
    if (!token) { setStatus('error'); return }

    api.get<{ message: string }>(`/auth/verify-email?token=${token}`)
      .then((res) => {
        if ('error' in res) { setStatus('error'); return }
        setStatus('ok')
        setTimeout(() => router.push('/login'), 2000)
      })
  }, [params, router])

  return (
    <div className="text-center">
      {status === 'loading' && <p className="text-muted">Ověřuji e-mail…</p>}
      {status === 'ok' && (
        <>
          <p className="text-green-400 font-semibold">E-mail byl úspěšně ověřen.</p>
          <p className="text-muted text-sm mt-2">Přesměrovávám na přihlášení…</p>
        </>
      )}
      {status === 'error' && (
        <p className="text-red-400">Neplatný nebo expirovaný ověřovací odkaz.</p>
      )}
    </div>
  )
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<p className="text-center text-muted">Načítám…</p>}>
      <VerifyEmailContent />
    </Suspense>
  )
}
