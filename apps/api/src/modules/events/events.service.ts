import { Inject, Injectable, NotFoundException, ForbiddenException } from '@nestjs/common'
import { eq, and, gte, lte, desc } from 'drizzle-orm'
import slugify from 'slugify'
import { DB, type Database } from '@/database/database.module'
import { events, eventAttendees } from '@libertin/db'
import type { CreateEventDto, UpdateEventDto, EventsQuery } from '@libertin/types'

@Injectable()
export class EventsService {
  constructor(@Inject(DB) private readonly db: Database) {}

  async findAll(query: EventsQuery) {
    const conditions = [eq(events.status, 'published')]
    if (query.category) conditions.push(eq(events.category, query.category))
    if (query.from) conditions.push(gte(events.startsAt, new Date(query.from)))
    if (query.to) conditions.push(lte(events.startsAt, new Date(query.to)))

    const offset = (query.page - 1) * query.limit

    return this.db.query.events.findMany({
      where: and(...conditions),
      orderBy: [desc(events.startsAt)],
      limit: query.limit,
      offset,
      with: { organizer: { with: { profile: true } } },
    })
  }

  async findFeatured() {
    return this.db.query.events.findMany({
      where: and(eq(events.status, 'published'), gte(events.startsAt, new Date())),
      orderBy: [desc(events.attendeesCount)],
      limit: 6,
      with: { organizer: { with: { profile: true } } },
    })
  }

  async findUpcoming() {
    return this.db.query.events.findMany({
      where: and(eq(events.status, 'published'), gte(events.startsAt, new Date())),
      orderBy: events.startsAt,
      limit: 10,
      with: { organizer: { with: { profile: true } } },
    })
  }

  async findBySlug(slug: string) {
    const event = await this.db.query.events.findFirst({
      where: eq(events.slug, slug),
      with: { organizer: { with: { profile: true } }, attendees: true },
    })
    if (!event) throw new NotFoundException('Akce nebyla nalezena')
    return event
  }

  async create(organizerId: string, dto: CreateEventDto) {
    const slug = slugify(dto.title, { lower: true, strict: true }) + '-' + Date.now()
    const { latitude, longitude, price, startsAt, endsAt, ...rest } = dto
    const [event] = await this.db
      .insert(events)
      .values({
        ...rest,
        organizerId,
        slug,
        startsAt: new Date(startsAt),
        endsAt: new Date(endsAt),
        latitude: latitude?.toString(),
        longitude: longitude?.toString(),
        price: price?.toString(),
      })
      .returning()
    return event!
  }

  async update(id: string, userId: string, dto: UpdateEventDto) {
    const event = await this.db.query.events.findFirst({ where: eq(events.id, id) })
    if (!event) throw new NotFoundException()
    if (event.organizerId !== userId) throw new ForbiddenException()

    const { latitude, longitude, price, startsAt, endsAt, ...rest } = dto
    const [updated] = await this.db
      .update(events)
      .set({
        ...rest,
        ...(startsAt !== undefined && { startsAt: new Date(startsAt) }),
        ...(endsAt !== undefined && { endsAt: new Date(endsAt) }),
        ...(latitude !== undefined && { latitude: latitude.toString() }),
        ...(longitude !== undefined && { longitude: longitude.toString() }),
        ...(price !== undefined && { price: price.toString() }),
        updatedAt: new Date(),
      })
      .where(eq(events.id, id))
      .returning()
    return updated!
  }

  async rsvp(eventId: string, userId: string, status: 'going' | 'interested' | 'not_going') {
    await this.db
      .insert(eventAttendees)
      .values({ eventId, userId, status })
      .onConflictDoUpdate({ target: [eventAttendees.eventId, eventAttendees.userId], set: { status } })
  }
}
