import { z } from 'zod'

export const PostVisibilityEnum = z.enum(['public', 'friends', 'private'])

export const CreatePostSchema = z.object({
  content: z.string().min(1).max(2000),
  mediaIds: z.array(z.string().uuid()).max(10).default([]),
  tags: z.array(z.string().max(30)).max(10).default([]),
  visibility: PostVisibilityEnum.default('public'),
})

export const CreateCommentSchema = z.object({
  content: z.string().min(1).max(500),
})

export const ReportSchema = z.object({
  reason: z.enum(['spam', 'nudity', 'harassment', 'hate_speech', 'other']),
  description: z.string().max(500).optional(),
})

export const FeedQuerySchema = z.object({
  filter: z.enum(['all', 'friends', 'community']).default('all'),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(20),
})

export type CreatePostDto = z.infer<typeof CreatePostSchema>
export type CreateCommentDto = z.infer<typeof CreateCommentSchema>
export type ReportDto = z.infer<typeof ReportSchema>
export type FeedQuery = z.infer<typeof FeedQuerySchema>
