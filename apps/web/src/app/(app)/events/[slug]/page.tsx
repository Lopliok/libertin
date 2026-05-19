'use client'

import { use } from 'react'
import Image from 'next/image'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { cs } from 'date-fns/locale'
import { api } from '@/lib/api'
import { useAuthStore } from '@/lib/stores/auth.store'

type RsvpStatus = 'going' | 'interested' | 'not_going'

interface Attendee {
  id: string
  userId: string
  status: RsvpStatus
}

interface EventDetail {
  id: string
  slug: string
  title: string
  description: string
  category: string
  status: string
  startsAt: string
  endsAt: string
  locationName: string
  locationAddress: string | null
  coverImageUrl: string | null
  maxAttendees: number | null
  attendeesCount: number
  isPrivate: boolean
  price: string | null
  organizer: { id: string; username: string; profile: { displayName: string | null; avatarUrl: string | null } | null }
  attendees: Attendee[]
}

const CATEGORY_LABELS: Record<string, string> = {
  naturism: 'Naturismus',
  swingers: 'Swingers',
  bdsm: 'BDSM',
  shibari: 'Shibari',
  other: 'Ostatní',
}

const RSVP_LABELS: Record<RsvpStatus, string> = {
  going: 'Zúčastním se',
  interested: 'Mám zájem',
  not_going: 'Nezúčastním se',
}

export default function EventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params)
  const user = useAuthStore((s) => s.user)
  const qc = useQueryClient()

  const { data: event, isLoading } = useQuery({
    queryKey: ['events', slug],
    queryFn: async () => {
      const res = await api.get<EventDetail>(`/events/${slug}`)
      if ('error' in (res as object)) throw new Error('Akce nenalezena')
      return res as EventDetail
    },
  })

  const rsvpMutation = useMutation({
    mutationFn: (status: RsvpStatus) =>
      api.post(`/events/${event!.id}/rsvp`, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['events', slug] }),
  })

  const myRsvp = user
    ? event?.attendees.find((a) => a.userId === user.id)?.status ?? null
    : null

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="h-64 bg-[var(--color-surface)] rounded-[var(--radius-md)] animate-pulse mb-6" />
        <div className="space-y-3">
          <div className="h-8 bg-[var(--color-surface)] rounded animate-pulse w-2/3" />
          <div className="h-4 bg-[var(--color-surface)] rounded animate-pulse w-1/3" />
        </div>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="text-center py-20 text-[var(--color-muted)]">
        Akce nebyla nalezena.
      </div>
    )
  }

  const goingCount = event.attendees.filter((a) => a.status === 'going').length
  const interestedCount = event.attendees.filter((a) => a.status === 'interested').length

  return (
    <div className="max-w-3xl mx-auto">
      <div className="relative h-64 sm:h-80 bg-[var(--color-surface-raised)] rounded-[var(--radius-md)] overflow-hidden mb-6">
        {event.coverImageUrl ? (
          <Image src={event.coverImageUrl} alt={event.title} fill className="object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[var(--color-muted)] text-sm">
            Bez obrázku
          </div>
        )}
        <span className="absolute top-3 left-3 bg-[var(--color-accent)] text-white text-xs px-3 py-1 rounded-full capitalize font-semibold">
          {CATEGORY_LABELS[event.category] ?? event.category}
        </span>
      </div>

      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold mb-2">{event.title}</h1>
          <div className="flex flex-wrap gap-4 text-sm text-[var(--color-muted)]">
            <span>
              {format(new Date(event.startsAt), 'd. MMMM yyyy, HH:mm', { locale: cs })}
              {' – '}
              {format(new Date(event.endsAt), 'd. MMMM yyyy, HH:mm', { locale: cs })}
            </span>
            <span>{event.locationName}</span>
            {event.locationAddress && <span>{event.locationAddress}</span>}
            {event.price && <span>{Number(event.price) === 0 ? 'Zdarma' : `${event.price} Kč`}</span>}
          </div>
        </div>

        <div className="flex items-center gap-6 p-4 bg-[var(--color-surface)] rounded-[var(--radius-md)]">
          <div className="text-center">
            <p className="text-xl font-bold">{goingCount}</p>
            <p className="text-xs text-[var(--color-muted)]">Zúčastní se</p>
          </div>
          <div className="text-center">
            <p className="text-xl font-bold">{interestedCount}</p>
            <p className="text-xs text-[var(--color-muted)]">Má zájem</p>
          </div>
          {event.maxAttendees && (
            <div className="text-center">
              <p className="text-xl font-bold">{event.maxAttendees}</p>
              <p className="text-xs text-[var(--color-muted)]">Max. míst</p>
            </div>
          )}
        </div>

        {user && (
          <div className="flex flex-wrap gap-2">
            {(['going', 'interested', 'not_going'] as const).map((status) => (
              <button
                key={status}
                onClick={() => rsvpMutation.mutate(status)}
                disabled={rsvpMutation.isPending}
                className={`px-4 py-2 text-sm rounded-sm font-medium transition-colors ${
                  myRsvp === status
                    ? 'bg-[var(--color-accent)] text-white'
                    : 'bg-[var(--color-surface)] text-[var(--color-foreground)] hover:bg-[var(--color-surface-raised)] border border-[var(--color-border)]'
                }`}
              >
                {RSVP_LABELS[status]}
              </button>
            ))}
          </div>
        )}

        <div className="prose prose-sm prose-invert max-w-none">
          <h2 className="text-base font-semibold mb-2">O akci</h2>
          <p className="text-sm text-[var(--color-muted)] leading-relaxed whitespace-pre-wrap">
            {event.description}
          </p>
        </div>

        <div className="flex items-center gap-3 p-4 bg-[var(--color-surface)] rounded-[var(--radius-md)]">
          <div className="w-10 h-10 rounded-full bg-[var(--color-accent)] flex items-center justify-center text-white font-bold text-sm overflow-hidden">
            {event.organizer.profile?.avatarUrl ? (
              <Image
                src={event.organizer.profile.avatarUrl}
                alt={event.organizer.username}
                width={40}
                height={40}
                className="object-cover"
              />
            ) : (
              event.organizer.username[0]?.toUpperCase()
            )}
          </div>
          <div>
            <p className="text-xs text-[var(--color-muted)]">Organizátor</p>
            <p className="text-sm font-semibold">
              {event.organizer.profile?.displayName ?? event.organizer.username}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
