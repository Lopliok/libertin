import Link from 'next/link'
import { CalendarDays, Users, Shield, Heart } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-background)]">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-[var(--color-border)]" style={{ background: 'rgba(26,26,26,0.95)', backdropFilter: 'blur(8px)' }}>
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <span className="text-xl font-bold text-[var(--color-accent)] tracking-tight">Libertin</span>
          <div className="flex items-center gap-2">
            <Link href="/login" className="text-sm text-[var(--color-muted)] hover:text-[var(--color-foreground)] transition-colors px-3 py-1.5">
              Přihlásit
            </Link>
            <Link
              href="/register"
              className="bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white text-sm font-medium px-4 py-1.5 rounded-md transition-colors"
            >
              Registrace
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative flex items-center justify-center min-h-[72vh] overflow-hidden">
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 60% 50%, rgba(230,57,70,0.15) 0%, transparent 60%)' }} />
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 20% 80%, rgba(230,57,70,0.08) 0%, transparent 50%)' }} />
        <div className="relative z-10 text-center max-w-2xl px-4 py-20">
          <div className="inline-flex items-center gap-2 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-full px-4 py-1.5 text-xs text-[var(--color-muted)] mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] animate-pulse" />
            Komunita pro dospělé 18+
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold mb-6 leading-tight tracking-tight">
            Komunita bez<br />
            <span className="text-[var(--color-accent)]">předsudků</span>
          </h1>
          <p className="text-base sm:text-lg text-[var(--color-muted)] mb-10 leading-relaxed max-w-lg mx-auto">
            Přirozené místo pro naturisty, swingery, příznivce shibari a BDSM.
            Setkávejte se, diskutujte a organizujte akce.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Link
              href="/register"
              className="bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-semibold px-8 py-3 rounded-md transition-colors text-sm"
            >
              Vstoupit do komunity
            </Link>
            <Link
              href="/events"
              className="border border-[var(--color-border)] text-[var(--color-foreground)] px-8 py-3 rounded-md hover:bg-[var(--color-surface)] transition-colors text-sm"
            >
              Prohlédnout akce
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-4 py-20 w-full">
        <h2 className="text-2xl font-bold text-center mb-3">Platforma Libertin</h2>
        <p className="text-center text-[var(--color-muted)] text-sm mb-12 max-w-md mx-auto">
          Bezpečný prostor pro otevřenou komunitu dospělých se sdílenými zájmy.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Users,
              title: 'Komunita',
              desc: 'Propojte se s lidmi se stejnými zájmy v respektujícím prostředí.',
            },
            {
              icon: CalendarDays,
              title: 'Akce',
              desc: 'Přehled akcí z oblasti naturismu, swingers, BDSM a shibari.',
            },
            {
              icon: Heart,
              title: 'Feed',
              desc: 'Sdílejte příspěvky, zážitky a získejte zpětnou vazbu.',
            },
            {
              icon: Shield,
              title: 'Soukromí',
              desc: 'Váš obsah je chráněný a dostupný jen ověřeným členům.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-5 hover:border-[var(--color-accent)]/30 transition-colors"
            >
              <div className="w-9 h-9 bg-[var(--color-accent)]/10 rounded-lg flex items-center justify-center mb-4">
                <Icon size={18} className="text-[var(--color-accent)]" />
              </div>
              <h3 className="font-semibold text-sm mb-2">{title}</h3>
              <p className="text-xs text-[var(--color-muted)] leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Communities */}
      <section className="border-t border-[var(--color-border)] w-full">
        <div className="max-w-5xl mx-auto px-4 py-20">
          <h2 className="text-2xl font-bold mb-3 text-center">Komunity</h2>
          <p className="text-center text-[var(--color-muted)] text-sm mb-10 max-w-md mx-auto">
            Dostupné po přihlášení a ověření věku.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { name: 'Naturismus', gradient: 'from-emerald-950' },
              { name: 'Swingers', gradient: 'from-rose-950' },
              { name: 'BDSM', gradient: 'from-violet-950' },
              { name: 'Shibari', gradient: 'from-amber-950' },
            ].map(({ name, gradient }) => (
              <Link
                key={name}
                href="/register"
                className={`bg-gradient-to-br ${gradient} to-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-6 text-center hover:border-[var(--color-accent)]/40 transition-colors group`}
              >
                <h3 className="font-semibold text-sm group-hover:text-[var(--color-accent)] transition-colors">
                  {name}
                </h3>
                <p className="text-xs text-[var(--color-muted)] mt-1.5">Po přihlášení →</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--color-border)] mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[var(--color-muted)]">
          <span className="font-bold text-[var(--color-accent)]">Libertin</span>
          <p>© 2026 Libertin — Výhradně pro osoby 18+</p>
          <div className="flex gap-4 text-xs">
            <Link href="/terms" className="hover:text-[var(--color-foreground)] transition-colors">Podmínky</Link>
            <Link href="/privacy" className="hover:text-[var(--color-foreground)] transition-colors">Soukromí</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
