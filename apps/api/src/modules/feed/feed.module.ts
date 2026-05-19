import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { FeedController } from './feed.controller'
import { FeedService } from './feed.service'
import { Post, PostSchema } from './schemas/post.schema'
import { Comment, CommentSchema } from './schemas/comment.schema'
import { UsersModule } from '../users/users.module'

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Post.name, schema: PostSchema },
      { name: Comment.name, schema: CommentSchema },
    ]),
    UsersModule,
  ],
  controllers: [FeedController],
  providers: [FeedService],
})
export class FeedModule {}
