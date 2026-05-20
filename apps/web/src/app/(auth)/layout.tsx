import Link from 'next/link'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-[var(--color-background)]">
      <Link href="/" className="text-2xl font-bold text-[var(--color-accent)] mb-8 tracking-tight">
        Libertin
      </Link>
      <div className="w-full max-w-md bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-8 shadow-2xl">
        {children}
      </div>
      <p className="mt-6 text-xs text-[var(--color-muted)] text-center">
        Platforma výhradně pro osoby starší 18 let.
      </p>
    </div>
  )
}
