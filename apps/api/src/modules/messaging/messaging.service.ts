import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { Message } from './schemas/message.schema'
import type { SendMessageDto, MessagesQuery } from '@libertin/types'

@Injectable()
export class MessagingService {
  constructor(@InjectModel(Message.name) private readonly messageModel: Model<Message>) {}

  async sendMessage(senderId: string, dto: SendMessageDto) {
    return this.messageModel.create({
      senderId,
      recipientId: dto.recipientId,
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
      { $match: { recipientId: userId } },
      { $sort: { createdAt: -1 } },
      { $group: { _id: '$senderId', lastMessage: { $first: '$$ROOT' } } },
      { $replaceRoot: { newRoot: '$lastMessage' } },
      { $sort: { createdAt: -1 } },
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
