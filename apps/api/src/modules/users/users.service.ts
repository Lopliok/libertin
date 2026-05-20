import { Inject, Injectable, NotFoundException } from '@nestjs/common'
import { eq, and } from 'drizzle-orm'
import * as crypto from 'crypto'
import { DB, type Database } from '@/database/database.module'
import { users, userProfiles, userInterests, blocks, follows, refreshTokens } from '@libertin/db'
import type { UpdateProfileDto } from '@libertin/types'

@Injectable()
export class UsersService {
  constructor(@Inject(DB) private readonly db: Database) {}

  async findBasicById(id: string): Promise<{ id: string; username: string } | null> {
    const result = await this.db
      .select({ id: users.id, username: users.username })
      .from(users)
      .where(eq(users.id, id))
      .limit(1)
    return result[0] ?? null
  }

  findByEmail(email: string) {
    return this.db.query.users.findFirst({ where: eq(users.email, email) })
  }

  findByUsername(username: string) {
    return this.db.query.users.findFirst({ where: eq(users.username, username) })
  }

  findById(id: string) {
    return this.db.query.users.findFirst({
      where: eq(users.id, id),
      with: { profile: true, interests: true },
    })
  }

  async create(data: {
    email: string
    username: string
    passwordHash: string
    birthDate: Date
  }) {
    const [user] = await this.db.insert(users).values(data).returning()
    await this.db.insert(userProfiles).values({ userId: user!.id })
    return user!
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const { interests, ...profileData } = dto

    await this.db
      .update(userProfiles)
      .set({ ...profileData, updatedAt: new Date() })
      .where(eq(userProfiles.userId, userId))

    if (interests !== undefined) {
      await this.db.delete(userInterests).where(eq(userInterests.userId, userId))
      if (interests.length > 0) {
        await this.db
          .insert(userInterests)
          .values(interests.map((interest) => ({ userId, interest })))
      }
    }

    return this.findById(userId)
  }

  async setTwoFactorSecret(userId: string, secret: string) {
    await this.db.update(users).set({ twoFactorSecret: secret }).where(eq(users.id, userId))
  }

  async enableTwoFactor(userId: string, enabled: boolean) {
    await this.db
      .update(users)
      .set({ twoFactorEnabled: enabled, updatedAt: new Date() })
      .where(eq(users.id, userId))
  }

  async setEmailVerifyToken(userId: string, token: string) {
    await this.db.update(users).set({ emailVerifyToken: token }).where(eq(users.id, userId))
  }

  async verifyEmail(token: string) {
    const user = await this.db.query.users.findFirst({
      where: eq(users.emailVerifyToken, token),
    })
    if (!user) return null
    await this.db
      .update(users)
      .set({ status: 'active', isEmailVerified: true, emailVerifyToken: null, updatedAt: new Date() })
      .where(eq(users.id, user.id))
    return user
  }

  async createPasswordResetToken(email: string) {
    const user = await this.findByEmail(email)
    if (!user) return null
    const token = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 3600_000)
    await this.db
      .update(users)
      .set({ passwordResetToken: token, passwordResetExpiresAt: expiresAt })
      .where(eq(users.id, user.id))
    return token
  }

  async findByResetToken(token: string) {
    return this.db.query.users.findFirst({
      where: and(
        eq(users.passwordResetToken, token),
      ),
    })
  }

  async updatePassword(userId: string, passwordHash: string) {
    await this.db
      .update(users)
      .set({ passwordHash, passwordResetToken: null, passwordResetExpiresAt: null, updatedAt: new Date() })
      .where(eq(users.id, userId))
  }

  async saveRefreshToken(userId: string, token: string, expiresAt: Date) {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex')
    await this.db.insert(refreshTokens).values({ userId, tokenHash, expiresAt })
  }

  async findAndDeleteRefreshToken(token: string) {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex')
    const [found] = await this.db
      .delete(refreshTokens)
      .where(eq(refreshTokens.tokenHash, tokenHash))
      .returning()
    return found ?? null
  }

  async revokeAllRefreshTokens(userId: string) {
    await this.db.delete(refreshTokens).where(eq(refreshTokens.userId, userId))
  }

  async blockUser(blockerId: string, blockedId: string) {
    await this.db.insert(blocks).values({ blockerId, blockedId }).onConflictDoNothing()
  }

  async unblockUser(blockerId: string, blockedId: string) {
    await this.db
      .delete(blocks)
      .where(and(eq(blocks.blockerId, blockerId), eq(blocks.blockedId, blockedId)))
  }

  async followUser(followerId: string, followingId: string) {
    await this.db.insert(follows).values({ followerId, followingId }).onConflictDoNothing()
  }

  async unfollowUser(followerId: string, followingId: string) {
    await this.db
      .delete(follows)
      .where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)))
  }
}
