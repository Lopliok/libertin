import {
  pgTable,
  pgEnum,
  uuid,
  varchar,
  text,
  boolean,
  timestamp,
  decimal,
  integer,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { users } from './users'

export const eventCategoryEnum = pgEnum('event_category', [
  'naturism',
  'swingers',
  'bdsm',
  'shibari',
  'other',
])
export const eventStatusEnum = pgEnum('event_status', [
  'draft',
  'pending',
  'published',
  'cancelled',
])
export const rsvpStatusEnum = pgEnum('rsvp_status', ['going', 'interested', 'not_going'])

export const events = pgTable(
  'events',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    organizerId: uuid('organizer_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 150 }).notNull(),
    slug: varchar('slug', { length: 200 }).notNull().unique(),
    description: text('description').notNull(),
    category: eventCategoryEnum('category').notNull(),
    status: eventStatusEnum('status').notNull().default('pending'),
    startsAt: timestamp('starts_at').notNull(),
    endsAt: timestamp('ends_at').notNull(),
    locationName: varchar('location_name', { length: 200 }).notNull(),
    locationAddress: varchar('location_address', { length: 500 }),
    latitude: decimal('latitude', { precision: 9, scale: 6 }),
    longitude: decimal('longitude', { precision: 9, scale: 6 }),
    coverImageUrl: varchar('cover_image_url', { length: 500 }),
    maxAttendees: integer('max_attendees'),
    attendeesCount: integer('attendees_count').notNull().default(0),
    isPrivate: boolean('is_private').notNull().default(false),
    price: decimal('price', { precision: 10, scale: 2 }),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [
    index('events_organizer_idx').on(t.organizerId),
    index('events_category_idx').on(t.category),
    index('events_status_idx').on(t.status),
    index('events_starts_at_idx').on(t.startsAt),
  ],
)

export const eventAttendees = pgTable(
  'event_attendees',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    eventId: uuid('event_id')
      .notNull()
      .references(() => events.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    status: rsvpStatusEnum('status').notNull().default('going'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('event_attendees_unique').on(t.eventId, t.userId),
    index('event_attendees_event_idx').on(t.eventId),
  ],
)

export const eventsRelations = relations(events, ({ one, many }) => ({
  organizer: one(users, { fields: [events.organizerId], references: [users.id] }),
  attendees: many(eventAttendees),
}))

export const eventAttendeesRelations = relations(eventAttendees, ({ one }) => ({
  event: one(events, { fields: [eventAttendees.eventId], references: [events.id] }),
  user: one(users, { fields: [eventAttendees.userId], references: [users.id] }),
}))
