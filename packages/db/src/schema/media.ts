import {
  pgTable,
  pgEnum,
  uuid,
  varchar,
  boolean,
  timestamp,
  integer,
  bigint,
  index,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { users } from './users'

export const mediaTypeEnum = pgEnum('media_type', ['image', 'video'])
export const mediaStatusEnum = pgEnum('media_status', [
  'processing',
  'ready',
  'failed',
  'rejected',
])

export const media = pgTable(
  'media',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    uploaderId: uuid('uploader_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    type: mediaTypeEnum('type').notNull(),
    status: mediaStatusEnum('status').notNull().default('processing'),
    originalKey: varchar('original_key', { length: 500 }).notNull(),
    processedKey: varchar('processed_key', { length: 500 }),
    thumbnailKey: varchar('thumbnail_key', { length: 500 }),
    mimeType: varchar('mime_type', { length: 100 }).notNull(),
    sizeBytes: bigint('size_bytes', { mode: 'number' }).notNull(),
    width: integer('width'),
    height: integer('height'),
    durationSeconds: integer('duration_seconds'),
    isNsfw: boolean('is_nsfw').notNull().default(true),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [
    index('media_uploader_idx').on(t.uploaderId),
    index('media_status_idx').on(t.status),
  ],
)

export const mediaRelations = relations(media, ({ one }) => ({
  uploader: one(users, { fields: [media.uploaderId], references: [users.id] }),
}))
