import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets'
import { Server, Socket } from 'socket.io'
import { MessagingService } from './messaging.service'
import type { SendMessageDto } from '@libertin/types'

@WebSocketGateway({ cors: { origin: '*' }, namespace: 'messaging' })
export class MessagingGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server

  private userSockets = new Map<string, string>()

  constructor(private readonly messagingService: MessagingService) {}

  handleConnection(socket: Socket) {
    const userId = socket.handshake.auth['userId'] as string | undefined
    if (userId) {
      this.userSockets.set(userId, socket.id)
      socket.join(`user:${userId}`)
    }
  }

  handleDisconnect(socket: Socket) {
    for (const [userId, socketId] of this.userSockets.entries()) {
      if (socketId === socket.id) {
        this.userSockets.delete(userId)
        break
      }
    }
  }

  @SubscribeMessage('send_message')
  async handleMessage(
    @ConnectedSocket() socket: Socket,
    @MessageBody() dto: SendMessageDto & { senderId: string },
  ) {
    const message = await this.messagingService.sendMessage(dto.senderId, dto)
    this.server.to(`user:${dto.recipientId}`).emit('new_message', message)
    return message
  }
}
