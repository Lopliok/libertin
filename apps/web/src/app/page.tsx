import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="bg-background min-h-screen">
      {/* Hero */}
      <section className="relative min-h-[60vh] flex items-center justify-center bg-surface px-4">
        <div className="text-center max-w-2xl">
          <h1 className="text-5xl font-bold mb-4 text-foreground">
            Seznamte se & najděte co se vám libí
          </h1>
          <p className="text-lg text-muted mb-8">
            Komunita pro naturisty, swingery, příznivce shibari a BDSM.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/register"
              className="bg-accent hover:bg-accent-hover text-white font-semibold px-8 py-3 rounded-md transition-colors"
            >
              Vstoupit do komunity
            </Link>
            <Link
              href="/events"
              className="border border-border text-foreground px-8 py-3 rounded-md hover:bg-surface-raised transition-colors"
            >
              Prohlédnout akce
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        {['Naturismus', 'Swingers', 'BDSM', 'Shibari'].map((cat) => (
          <div key={cat} className="mb-12">
            <h2 className="text-2xl font-bold mb-4 text-foreground">{cat}</h2>
            <p className="text-muted">
              Sekce komunity pro {cat.toLowerCase()} je dostupná po přihlášení.
            </p>
          </div>
        ))}
      </section>
    </main>
  )
}
