import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { MessagingGateway } from './messaging.gateway'
import { MessagingService } from './messaging.service'
import { MessagingController } from './messaging.controller'
import { Message, MessageSchema } from './schemas/message.schema'
import { UsersModule } from '../users/users.module'

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Message.name, schema: MessageSchema }]),
    UsersModule,
  ],
  controllers: [MessagingController],
  providers: [MessagingGateway, MessagingService],
})
export class MessagingModule {}
