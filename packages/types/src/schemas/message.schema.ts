import { z } from 'zod'

export const SendMessageSchema = z.object({
  recipientId: z.string().uuid(),
  content: z.string().min(1).max(2000),
  encryptedContent: z.string().optional(),
  publicKey: z.string().optional(),
})

export const MessagesQuerySchema = z.object({
  conversationWith: z.string().uuid(),
  before: z.string().datetime().optional(),
  limit: z.coerce.number().int().positive().max(100).default(50),
})

export type SendMessageDto = z.infer<typeof SendMessageSchema>
export type MessagesQuery = z.infer<typeof MessagesQuerySchema>
