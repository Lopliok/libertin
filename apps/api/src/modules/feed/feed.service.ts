import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { Post } from './schemas/post.schema'
import { Comment } from './schemas/comment.schema'
import { UsersService } from '../users/users.service'
import type { CreatePostDto, CreateCommentDto, FeedQuery } from '@libertin/types'

@Injectable()
export class FeedService {
  constructor(
    @InjectModel(Post.name) private readonly postModel: Model<Post>,
    @InjectModel(Comment.name) private readonly commentModel: Model<Comment>,
    private readonly usersService: UsersService,
  ) {}

  async getFeed(userId: string, query: FeedQuery) {
    const filter: Record<string, unknown> = {}
    if (query.filter === 'friends') filter['followedBy'] = userId

    return this.postModel
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .lean()
  }

  async createPost(authorId: string, dto: CreatePostDto) {
    const user = await this.usersService.findById(authorId)
    if (!user) throw new NotFoundException()
    return this.postModel.create({ authorId, authorUsername: user.username, ...dto })
  }

  async likePost(postId: string, userId: string) {
    await this.postModel.findByIdAndUpdate(
      postId,
      { $addToSet: { likedBy: userId }, $inc: { likesCount: 1 } },
    )
  }

  async unlikePost(postId: string, userId: string) {
    await this.postModel.findByIdAndUpdate(
      postId,
      { $pull: { likedBy: userId }, $inc: { likesCount: -1 } },
    )
  }

  async deletePost(postId: string, authorId: string) {
    const post = await this.postModel.findOneAndDelete({ _id: postId, authorId })
    if (!post) throw new ForbiddenException()
    await this.commentModel.deleteMany({ postId })
  }

  async getComments(postId: string) {
    return this.commentModel.find({ postId }).sort({ createdAt: 1 }).lean()
  }

  async addComment(postId: string, authorId: string, dto: CreateCommentDto) {
    const user = await this.usersService.findById(authorId)
    if (!user) throw new NotFoundException()
    const comment = await this.commentModel.create({
      postId,
      authorId,
      authorUsername: user.username,
      content: dto.content,
    })
    await this.postModel.findByIdAndUpdate(postId, { $inc: { commentsCount: 1 } })
    return comment
  }

  async deleteComment(commentId: string, authorId: string) {
    const comment = await this.commentModel.findOneAndDelete({ _id: commentId, authorId })
    if (!comment) throw new ForbiddenException()
    await this.postModel.findByIdAndUpdate(comment.postId, { $inc: { commentsCount: -1 } })
  }
}
