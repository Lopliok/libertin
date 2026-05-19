'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const items = [
  { href: '/feed', label: 'Feed' },
  { href: '/events', label: 'Akce' },
  { href: '/messages', label: 'Zprávy' },
  { href: '/search', label: 'Hledání' },
  { href: '/profile', label: 'Profil' },
  { href: '/settings', label: 'Nastavení' },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden lg:block w-56 shrink-0">
      <nav className="flex flex-col gap-1 sticky top-20">
        {items.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'px-3 py-2 rounded-[var(--radius-sm)] text-sm transition-colors',
              pathname.startsWith(href)
                ? 'bg-[var(--color-accent)] text-white font-medium'
                : 'text-[var(--color-muted)] hover:bg-[var(--color-surface-raised)] hover:text-[var(--color-foreground)]',
            )}
          >
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  )
}
