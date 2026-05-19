import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { Document } from 'mongoose'

@Schema({ timestamps: true, collection: 'comments' })
export class Comment extends Document {
  @Prop({ required: true }) postId!: string
  @Prop({ required: true }) authorId!: string
  @Prop({ required: true }) authorUsername!: string
  @Prop({ required: true }) content!: string
}

export const CommentSchema = SchemaFactory.createForClass(Comment)
CommentSchema.index({ postId: 1, createdAt: -1 })
