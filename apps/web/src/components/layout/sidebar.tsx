'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuthStore } from '@/lib/stores/auth.store'
import { cn } from '@/lib/utils'
import { Rss, CalendarDays, MessageSquare, Search, User, Settings } from 'lucide-react'

const items = [
  { href: '/feed', label: 'Feed', icon: Rss, auth: true },
  { href: '/events', label: 'Akce', icon: CalendarDays },
  { href: '/messages', label: 'Zprávy', icon: MessageSquare, auth: true },
  { href: '/search', label: 'Hledání', icon: Search, auth: true },
  { href: '/profile', label: 'Profil', icon: User, auth: true },
  { href: '/settings', label: 'Nastavení', icon: Settings, auth: true },
]

export function Sidebar() {
  const pathname = usePathname()
  const user = useAuthStore((s) => s.user)

  return (
    <aside className="hidden lg:flex flex-col w-52 shrink-0 gap-3">
      {user && (
        <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-[var(--radius-md)] bg-[var(--color-surface)]">
          <div className="w-8 h-8 rounded-full bg-[var(--color-accent)] flex items-center justify-center text-white text-sm font-bold shrink-0">
            {user.username[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold leading-tight truncate">{user.username}</p>
            <Link href="/profile" className="text-xs text-[var(--color-muted)] hover:text-[var(--color-accent)] transition-colors">
              Zobrazit profil
            </Link>
          </div>
        </div>
      )}

      <nav className="flex flex-col gap-0.5 sticky top-20">
        {items
          .filter((item) => !item.auth || user)
          .map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== '/' && pathname.startsWith(href))
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex items-center gap-2.5 px-3 py-2 rounded-[var(--radius-md)] text-sm transition-colors',
                  active
                    ? 'bg-[var(--color-accent)]/10 text-[var(--color-accent)] font-medium'
                    : 'text-[var(--color-muted)] hover:bg-[var(--color-surface)] hover:text-[var(--color-foreground)]',
                )}
              >
                <Icon size={16} strokeWidth={active ? 2.5 : 1.75} />
                {label}
              </Link>
            )
          })}
      </nav>
    </aside>
  )
}
