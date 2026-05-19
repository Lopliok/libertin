import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common'
import { FeedService } from './feed.service'
import { CurrentUser, JwtPayload } from '@/common/decorators/current-user.decorator'
import { ZodValidationPipe } from '@/common/pipes/zod-validation.pipe'
import { CreatePostSchema, FeedQuerySchema, type CreatePostDto, type FeedQuery } from '@libertin/types'

@Controller('feed')
export class FeedController {
  constructor(private readonly feedService: FeedService) {}

  @Get()
  getFeed(
    @CurrentUser() user: JwtPayload,
    @Query(new ZodValidationPipe(FeedQuerySchema)) query: FeedQuery,
  ) {
    return this.feedService.getFeed(user.sub, query)
  }

  @Post('posts')
  createPost(
    @CurrentUser() user: JwtPayload,
    @Body(new ZodValidationPipe(CreatePostSchema)) dto: CreatePostDto,
  ) {
    return this.feedService.createPost(user.sub, dto)
  }

  @Post('posts/:id/like')
  @HttpCode(HttpStatus.NO_CONTENT)
  likePost(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.feedService.likePost(id, user.sub)
  }

  @Delete('posts/:id/like')
  @HttpCode(HttpStatus.NO_CONTENT)
  unlikePost(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.feedService.unlikePost(id, user.sub)
  }

  @Delete('posts/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deletePost(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.feedService.deletePost(id, user.sub)
  }
}
