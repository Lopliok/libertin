'use client'

import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { EventCard } from '@/components/features/events/event-card'

export default function EventsPage() {
  const { data: featured } = useQuery({
    queryKey: ['events', 'featured'],
    queryFn: () => api.get('/events/featured'),
  })
  const { data: upcoming } = useQuery({
    queryKey: ['events', 'upcoming'],
    queryFn: () => api.get('/events/upcoming'),
  })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">Akce</h1>

      <section className="mb-12">
        <h2 className="text-lg font-semibold mb-4 text-[var(--color-muted)]">Doporučené akce</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {Array.isArray(featured) &&
            featured.map((event: Record<string, unknown>) => (
              <EventCard key={event['id'] as string} event={event} />
            ))}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-4 text-[var(--color-muted)]">Nadcházející akce</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {Array.isArray(upcoming) &&
            upcoming.map((event: Record<string, unknown>) => (
              <EventCard key={event['id'] as string} event={event} />
            ))}
        </div>
      </section>
    </div>
  )
}
