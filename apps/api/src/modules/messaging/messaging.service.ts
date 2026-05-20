import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { Message } from './schemas/message.schema'
import { UsersService } from '../users/users.service'
import type { SendMessageDto, MessagesQuery } from '@libertin/types'

@Injectable()
export class MessagingService {
  constructor(
    @InjectModel(Message.name) private readonly messageModel: Model<Message>,
    private readonly usersService: UsersService,
  ) {}

  async sendMessage(senderId: string, dto: SendMessageDto) {
    const [sender, recipient] = await Promise.all([
      this.usersService.findBasicById(senderId),
      this.usersService.findBasicById(dto.recipientId),
    ])
    return this.messageModel.create({
      senderId,
      recipientId: dto.recipientId,
      senderUsername: sender?.username ?? 'unknown',
      recipientUsername: recipient?.username ?? 'unknown',
      encryptedContent: dto.encryptedContent ?? dto.content,
      senderPublicKey: dto.publicKey,
    })
  }

  async getConversation(userId: string, query: MessagesQuery) {
    const other = query.conversationWith
    const filter: Record<string, unknown> = {
      $or: [
        { senderId: userId, recipientId: other },
        { senderId: other, recipientId: userId },
      ],
    }
    if (query.before) filter['createdAt'] = { $lt: new Date(query.before) }

    return this.messageModel
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(query.limit)
      .lean()
  }

  async getInbox(userId: string) {
    return this.messageModel.aggregate([
      { $match: { $or: [{ senderId: userId }, { recipientId: userId }] } },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: {
            $cond: [{ $eq: ['$senderId', userId] }, '$recipientId', '$senderId'],
          },
          lastMessage: { $first: '$$ROOT' },
          unreadCount: {
            $sum: {
              $cond: [
                { $and: [{ $eq: ['$recipientId', userId] }, { $eq: ['$isRead', false] }] },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $addFields: {
          partnerId: '$_id',
          partnerUsername: {
            $cond: [
              { $eq: ['$lastMessage.senderId', userId] },
              '$lastMessage.recipientUsername',
              '$lastMessage.senderUsername',
            ],
          },
        },
      },
      { $project: { _id: 0, partnerId: 1, partnerUsername: 1, lastMessage: 1, unreadCount: 1 } },
      { $sort: { 'lastMessage.createdAt': -1 } },
      { $limit: 30 },
    ])
  }

  async markAsRead(messageId: string, userId: string) {
    return this.messageModel.findOneAndUpdate(
      { _id: messageId, recipientId: userId },
      { isRead: true, readAt: new Date() },
    )
  }
}
