import { Controller, Get, Post, Body } from '@nestjs/common'
import { MediaService } from './media.service'
import { CurrentUser, JwtPayload } from '@/common/decorators/current-user.decorator'

@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Get('my')
  getMyMedia(@CurrentUser() user: JwtPayload) {
    return this.mediaService.findByUploader(user.sub)
  }

  @Post('initiate')
  initiateUpload(
    @CurrentUser() user: JwtPayload,
    @Body() body: { type: 'image' | 'video'; mimeType: string; sizeBytes: number },
  ) {
    return this.mediaService.initiateUpload(user.sub, body.type, body.mimeType, body.sizeBytes)
  }
}
