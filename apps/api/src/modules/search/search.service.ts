import { Inject, Injectable } from '@nestjs/common'
import { ilike, or, eq } from 'drizzle-orm'
import { DB, type Database } from '@/database/database.module'
import { users, userProfiles } from '@libertin/db'

@Injectable()
export class SearchService {
  constructor(@Inject(DB) private readonly db: Database) {}

  async searchUsers(query: string, limit = 20) {
    return this.db.query.users.findMany({
      where: or(ilike(users.username, `%${query}%`)),
      with: { profile: true },
      limit,
    })
  }
}
