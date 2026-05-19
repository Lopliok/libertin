import { Controller, Get, Post, Patch, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common'
import { MessagingService } from './messaging.service'
import { CurrentUser, JwtPayload } from '@/common/decorators/current-user.decorator'
import { ZodValidationPipe } from '@/common/pipes/zod-validation.pipe'
import { SendMessageSchema, MessagesQuerySchema, type SendMessageDto, type MessagesQuery } from '@libertin/types'

@Controller('messages')
export class MessagingController {
  constructor(private readonly messagingService: MessagingService) {}

  @Get('inbox')
  getInbox(@CurrentUser() user: JwtPayload) {
    return this.messagingService.getInbox(user.sub)
  }

  @Get()
  getConversation(
    @CurrentUser() user: JwtPayload,
    @Query(new ZodValidationPipe(MessagesQuerySchema)) query: MessagesQuery,
  ) {
    return this.messagingService.getConversation(user.sub, query)
  }

  @Post()
  sendMessage(
    @CurrentUser() user: JwtPayload,
    @Body(new ZodValidationPipe(SendMessageSchema)) dto: SendMessageDto,
  ) {
    return this.messagingService.sendMessage(user.sub, dto)
  }

  @Patch(':id/read')
  @HttpCode(HttpStatus.NO_CONTENT)
  markRead(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.messagingService.markAsRead(id, user.sub)
  }
}
