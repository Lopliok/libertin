import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { Post } from './schemas/post.schema'
import type { CreatePostDto, FeedQuery } from '@libertin/types'

@Injectable()
export class FeedService {
  constructor(@InjectModel(Post.name) private readonly postModel: Model<Post>) {}

  async getFeed(userId: string, query: FeedQuery) {
    const filter: Record<string, unknown> = {}
    if (query.filter === 'friends') filter['followedBy'] = userId

    const posts = await this.postModel
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .lean()

    return posts
  }

  async createPost(authorId: string, dto: CreatePostDto) {
    return this.postModel.create({ authorId, ...dto })
  }

  async likePost(postId: string, userId: string) {
    return this.postModel.findByIdAndUpdate(
      postId,
      { $addToSet: { likedBy: userId }, $inc: { likesCount: 1 } },
      { new: true },
    )
  }

  async unlikePost(postId: string, userId: string) {
    return this.postModel.findByIdAndUpdate(
      postId,
      { $pull: { likedBy: userId }, $inc: { likesCount: -1 } },
      { new: true },
    )
  }

  async deletePost(postId: string, authorId: string) {
    return this.postModel.findOneAndDelete({ _id: postId, authorId })
  }
}
