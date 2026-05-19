import { z } from 'zod'

export const EventCategoryEnum = z.enum(['naturism', 'swingers', 'bdsm', 'shibari', 'other'])
export const EventStatusEnum = z.enum(['draft', 'pending', 'published', 'cancelled'])
export const RsvpStatusEnum = z.enum(['going', 'interested', 'not_going'])

export const CreateEventSchema = z.object({
  title: z.string().min(3).max(150),
  description: z.string().min(10).max(5000),
  category: EventCategoryEnum,
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
  locationName: z.string().min(1).max(200),
  locationAddress: z.string().max(500).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  maxAttendees: z.number().int().positive().optional(),
  isPrivate: z.boolean().default(false),
  price: z.number().nonnegative().optional(),
})

export const UpdateEventSchema = CreateEventSchema.partial()

export const EventSchema = z.object({
  id: z.string().uuid(),
  organizerId: z.string().uuid(),
  title: z.string(),
  slug: z.string(),
  description: z.string(),
  category: EventCategoryEnum,
  status: EventStatusEnum,
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
  locationName: z.string(),
  locationAddress: z.string().nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  coverImageUrl: z.string().url().nullable(),
  maxAttendees: z.number().nullable(),
  attendeesCount: z.number(),
  isPrivate: z.boolean(),
  price: z.number().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})

export const EventsQuerySchema = z.object({
  category: EventCategoryEnum.optional(),
  from: z.string().date().optional(),
  to: z.string().date().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  radiusKm: z.number().positive().max(500).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(20),
})

export type CreateEventDto = z.infer<typeof CreateEventSchema>
export type UpdateEventDto = z.infer<typeof UpdateEventSchema>
export type Event = z.infer<typeof EventSchema>
export type EventsQuery = z.infer<typeof EventsQuerySchema>
