import { Inject, Injectable } from '@nestjs/common'
import { eq, count, desc } from 'drizzle-orm'
import { DB, type Database } from '@/database/database.module'
import { users, events } from '@libertin/db'

@Injectable()
export class AdminService {
  constructor(@Inject(DB) private readonly db: Database) {}

  async getStats() {
    const [totalUsers] = await this.db.select({ count: count() }).from(users)
    const [totalEvents] = await this.db.select({ count: count() }).from(events)
    const [activeUsers] = await this.db
      .select({ count: count() })
      .from(users)
      .where(eq(users.status, 'active'))

    return { totalUsers: totalUsers?.count, totalEvents: totalEvents?.count, activeUsers: activeUsers?.count }
  }

  listUsers(page: number, limit: number) {
    return this.db.query.users.findMany({
      with: { profile: true },
      limit,
      offset: (page - 1) * limit,
      orderBy: [desc(users.createdAt)],
    })
  }

  async banUser(userId: string) {
    await this.db.update(users).set({ status: 'banned', updatedAt: new Date() }).where(eq(users.id, userId))
  }

  async activateUser(userId: string) {
    await this.db.update(users).set({ status: 'active', updatedAt: new Date() }).where(eq(users.id, userId))
  }
}
