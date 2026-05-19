import { Inject, Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { eq, desc } from 'drizzle-orm'
import { DB, type Database } from '@/database/database.module'
import { media } from '@libertin/db'

@Injectable()
export class MediaService {
  constructor(
    @Inject(DB) private readonly db: Database,
    private readonly config: ConfigService,
  ) {}

  async initiateUpload(uploaderId: string, type: 'image' | 'video', mimeType: string, sizeBytes: number) {
    const [record] = await this.db
      .insert(media)
      .values({
        uploaderId,
        type,
        status: 'processing',
        originalKey: `uploads/${uploaderId}/${Date.now()}`,
        mimeType,
        sizeBytes,
      })
      .returning()

    return record!
  }

  async markReady(id: string, processedKey: string, thumbnailKey?: string, width?: number, height?: number) {
    const [updated] = await this.db
      .update(media)
      .set({ status: 'ready', processedKey, thumbnailKey, width, height })
      .where(eq(media.id, id))
      .returning()
    return updated!
  }

  getPublicUrl(key: string) {
    const base = this.config.get<string>('minio.publicUrl')
    const bucket = this.config.get<string>('minio.bucket')
    return `${base}/${bucket}/${key}`
  }

  findByUploader(uploaderId: string) {
    return this.db.query.media.findMany({
      where: eq(media.uploaderId, uploaderId),
      orderBy: [desc(media.createdAt)],
    })
  }
}
