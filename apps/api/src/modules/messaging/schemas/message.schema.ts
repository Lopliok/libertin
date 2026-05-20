import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { Document } from 'mongoose'

@Schema({ timestamps: true, collection: 'messages' })
export class Message extends Document {
  @Prop({ required: true })
  senderId!: string

  @Prop({ required: true })
  recipientId!: string

  @Prop({ required: true })
  senderUsername!: string

  @Prop({ required: true })
  recipientUsername!: string

  @Prop({ required: true })
  encryptedContent!: string

  @Prop()
  senderPublicKey?: string

  @Prop({ default: false })
  isRead!: boolean

  @Prop()
  readAt?: Date
}

export const MessageSchema = SchemaFactory.createForClass(Message)
MessageSchema.index({ senderId: 1, recipientId: 1 })
MessageSchema.index({ recipientId: 1, isRead: 1 })
MessageSchema.index({ createdAt: -1 })
