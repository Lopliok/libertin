import { Module } from '@nestjs/common'
import { APP_GUARD } from '@nestjs/core'
import { ConfigModule } from '@nestjs/config'
import { ThrottlerModule } from '@nestjs/throttler'
import { ScheduleModule } from '@nestjs/schedule'
import configuration from './config/configuration'
import { DatabaseModule } from './database/database.module'
import { MongoModule } from './database/mongo.module'
import { AuthModule } from './modules/auth/auth.module'
import { UsersModule } from './modules/users/users.module'
import { FeedModule } from './modules/feed/feed.module'
import { EventsModule } from './modules/events/events.module'
import { MessagingModule } from './modules/messaging/messaging.module'
import { MediaModule } from './modules/media/media.module'
import { SearchModule } from './modules/search/search.module'
import { AdminModule } from './modules/admin/admin.module'
import { NotificationsModule } from './modules/notifications/notifications.module'
import { JwtAuthGuard } from './common/guards/jwt-auth.guard'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    ScheduleModule.forRoot(),
    DatabaseModule,
    MongoModule,
    AuthModule,
    UsersModule,
    FeedModule,
    EventsModule,
    MessagingModule,
    MediaModule,
    SearchModule,
    AdminModule,
    NotificationsModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ],
})
export class AppModule {}
