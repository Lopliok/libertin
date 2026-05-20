import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets'
import { Server, Socket } from 'socket.io'

@WebSocketGateway({ cors: { origin: '*' }, namespace: 'messaging' })
export class MessagingGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server

  handleConnection(socket: Socket) {
    const userId = socket.handshake.auth['userId'] as string | undefined
    if (userId) {
      socket.join(`user:${userId}`)
    }
  }

  handleDisconnect(_socket: Socket) {
    // rooms are cleaned up automatically by Socket.io on disconnect
  }

  emitToUser(userId: string, event: string, data: unknown) {
    this.server.to(`user:${userId}`).emit(event, data)
  }
}
