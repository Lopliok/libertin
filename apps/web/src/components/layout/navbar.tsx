'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuthStore } from '@/lib/stores/auth.store'
import { api } from '@/lib/api'
import { cn } from '@/lib/utils'

const navLinks = [
  { href: '/events', label: 'Akce' },
  { href: '/feed', label: 'Feed', auth: true },
  { href: '/messages', label: 'Zprávy', auth: true },
  { href: '/search', label: 'Hledání', auth: true },
]

export function Navbar() {
  const { user, clearUser } = useAuthStore()
  const router = useRouter()
  const pathname = usePathname()

  async function handleLogout() {
    await api.post('/auth/logout')
    clearUser()
    router.push('/')
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--color-border)]" style={{ background: 'rgba(26,26,26,0.95)', backdropFilter: 'blur(8px)' }}>
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-4">
        <Link
          href={user ? '/feed' : '/'}
          className="text-xl font-bold text-[var(--color-accent)] tracking-tight shrink-0"
        >
          Libertin
        </Link>

        <nav className="hidden md:flex items-center gap-0.5 flex-1">
          {navLinks.filter((l) => !l.auth || user).map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'px-3 py-1.5 rounded-md text-sm transition-colors',
                pathname.startsWith(href)
                  ? 'bg-[var(--color-accent)]/10 text-[var(--color-accent)] font-medium'
                  : 'text-[var(--color-muted)] hover:text-[var(--color-foreground)] hover:bg-[var(--color-surface-raised)]',
              )}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 ml-auto shrink-0">
          {user ? (
            <>
              <Link
                href="/profile"
                className="flex items-center gap-2 hover:opacity-80 transition-opacity"
              >
                <div className="w-7 h-7 rounded-full bg-[var(--color-accent)] flex items-center justify-center text-white text-xs font-bold">
                  {user.username[0]?.toUpperCase()}
                </div>
                <span className="text-sm text-[var(--color-muted)] hidden sm:block">{user.username}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="text-xs text-[var(--color-muted)] hover:text-[var(--color-foreground)] transition-colors px-2 py-1 ml-1"
              >
                Odhlásit
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm text-[var(--color-muted)] hover:text-[var(--color-foreground)] transition-colors px-3 py-1.5"
              >
                Přihlásit
              </Link>
              <Link
                href="/register"
                className="bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white text-sm font-medium px-4 py-1.5 rounded-md transition-colors"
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
