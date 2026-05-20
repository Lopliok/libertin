import { io, type Socket } from 'socket.io-client'

let socket: Socket | null = null

export function getSocket(userId: string): Socket {
  if (socket?.connected) return socket
  if (socket) socket.disconnect()

  socket = io('/messaging', {
    path: '/socket.io/',
    auth: { userId },
    transports: ['websocket', 'polling'],
    reconnectionAttempts: 5,
  })

  return socket
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}
