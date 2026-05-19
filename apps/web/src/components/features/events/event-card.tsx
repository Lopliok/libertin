import Image from 'next/image'
import Link from 'next/link'
import { format } from 'date-fns'
import { cs } from 'date-fns/locale'

interface Props {
  event: Record<string, unknown>
}

export function EventCard({ event }: Props) {
  const slug = event['slug'] as string
  const title = event['title'] as string
  const coverImageUrl = event['coverImageUrl'] as string | undefined
  const startsAt = event['startsAt'] as string
  const locationName = event['locationName'] as string
  const category = event['category'] as string

  return (
    <Link
      href={`/events/${slug}`}
      className="group block bg-[var(--color-surface)] rounded-[var(--radius-md)] overflow-hidden border border-[var(--color-border)] hover:border-[var(--color-accent)] transition-colors"
    >
      <div className="relative h-44 bg-[var(--color-surface-raised)]">
        {coverImageUrl && (
          <Image src={coverImageUrl} alt={title} fill className="object-cover" />
        )}
        <span className="absolute top-2 left-2 bg-[var(--color-accent)] text-white text-xs px-2 py-0.5 rounded-full capitalize">
          {category}
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-sm group-hover:text-[var(--color-accent)] transition-colors line-clamp-2">
          {title}
        </h3>
        <p className="text-[var(--color-muted)] text-xs mt-2">
          {format(new Date(startsAt), 'd. MMMM yyyy', { locale: cs })}
        </p>
        <p className="text-[var(--color-muted)] text-xs truncate">{locationName}</p>
      </div>
    </Link>
  )
}
