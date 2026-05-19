'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/lib/stores/auth.store'
import { api } from '@/lib/api'

export function Navbar() {
  const { user, clearUser } = useAuthStore()
  const router = useRouter()

  async function handleLogout() {
    await api.post('/auth/logout')
    clearUser()
    router.push('/login')
  }

  return (
    <header className="sticky top-0 z-50 bg-[var(--color-surface)] border-b border-[var(--color-border)]">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-[var(--color-accent)]">
          Libertin
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm">
          <Link href="/events" className="text-[var(--color-muted)] hover:text-[var(--color-foreground)] transition-colors">
            Akce
          </Link>
          {user && (
            <>
              <Link href="/feed" className="text-[var(--color-muted)] hover:text-[var(--color-foreground)] transition-colors">
                Feed
              </Link>
              <Link href="/messages" className="text-[var(--color-muted)] hover:text-[var(--color-foreground)] transition-colors">
                Zprávy
              </Link>
            </>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <button
              onClick={handleLogout}
              className="text-sm text-[var(--color-muted)] hover:text-[var(--color-foreground)] transition-colors"
            >
              Odhlásit
            </button>
          ) : (
            <>
              <Link href="/login" className="text-sm text-[var(--color-muted)] hover:text-[var(--color-foreground)] transition-colors">
                Přihlásit
              </Link>
              <Link
                href="/register"
                className="bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white text-sm font-medium px-4 py-1.5 rounded-[var(--radius-sm)] transition-colors"
              >
                Registrace
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
