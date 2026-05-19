import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { Document } from 'mongoose'

@Schema({ timestamps: true, collection: 'posts' })
export class Post extends Document {
  @Prop({ required: true })
  authorId!: string

  @Prop({ required: true })
  authorUsername!: string

  @Prop({ required: true })
  content!: string

  @Prop({ type: [String], default: [] })
  mediaIds!: string[]

  @Prop({ type: [String], default: [] })
  tags!: string[]

  @Prop({ default: 0 })
  likesCount!: number

  @Prop({ default: 0 })
  commentsCount!: number

  @Prop({ enum: ['public', 'friends', 'private'], default: 'public' })
  visibility!: string

  @Prop({ type: [String], default: [] })
  likedBy!: string[]
}

export const PostSchema = SchemaFactory.createForClass(Post)
PostSchema.index({ authorId: 1 })
PostSchema.index({ createdAt: -1 })
PostSchema.index({ tags: 1 })
