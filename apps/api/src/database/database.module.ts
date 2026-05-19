import { Module, Global } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { createDb, type Database } from '@libertin/db'

export const DB = Symbol('DRIZZLE_DB')

@Global()
@Module({
  providers: [
    {
      provide: DB,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => createDb(config.get<string>('database.url')!),
    },
  ],
  exports: [DB],
})
export class DatabaseModule {}

export type { Database }
