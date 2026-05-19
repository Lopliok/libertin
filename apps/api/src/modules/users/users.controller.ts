import {
  Controller,
  Get,
  Patch,
  Post,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common'
import { UsersService } from './users.service'
import { CurrentUser, JwtPayload } from '@/common/decorators/current-user.decorator'
import { ZodValidationPipe } from '@/common/pipes/zod-validation.pipe'
import { UpdateProfileSchema, type UpdateProfileDto } from '@libertin/types'

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get(':username')
  getProfile(@Param('username') username: string) {
    return this.usersService.findByUsername(username)
  }

  @Patch('me/profile')
  updateProfile(
    @CurrentUser() user: JwtPayload,
    @Body(new ZodValidationPipe(UpdateProfileSchema)) dto: UpdateProfileDto,
  ) {
    return this.usersService.updateProfile(user.sub, dto)
  }

  @Post(':id/follow')
  @HttpCode(HttpStatus.NO_CONTENT)
  follow(@CurrentUser() user: JwtPayload, @Param('id', ParseUUIDPipe) targetId: string) {
    return this.usersService.followUser(user.sub, targetId)
  }

  @Delete(':id/follow')
  @HttpCode(HttpStatus.NO_CONTENT)
  unfollow(@CurrentUser() user: JwtPayload, @Param('id', ParseUUIDPipe) targetId: string) {
    return this.usersService.unfollowUser(user.sub, targetId)
  }

  @Post(':id/block')
  @HttpCode(HttpStatus.NO_CONTENT)
  block(@CurrentUser() user: JwtPayload, @Param('id', ParseUUIDPipe) targetId: string) {
    return this.usersService.blockUser(user.sub, targetId)
  }

  @Delete(':id/block')
  @HttpCode(HttpStatus.NO_CONTENT)
  unblock(@CurrentUser() user: JwtPayload, @Param('id', ParseUUIDPipe) targetId: string) {
    return this.usersService.unblockUser(user.sub, targetId)
  }
}
