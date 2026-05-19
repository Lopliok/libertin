import { Controller, Get, Patch, Param, ParseUUIDPipe, Query, UseGuards } from '@nestjs/common'
import { AdminService } from './admin.service'
import { Roles } from '@/common/decorators/roles.decorator'
import { RolesGuard } from '@/common/guards/roles.guard'

@Controller('admin')
@UseGuards(RolesGuard)
@Roles('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  getStats() {
    return this.adminService.getStats()
  }

  @Get('users')
  listUsers(@Query('page') page = '1', @Query('limit') limit = '20') {
    return this.adminService.listUsers(parseInt(page), parseInt(limit))
  }

  @Patch('users/:id/ban')
  banUser(@Param('id', ParseUUIDPipe) id: string) {
    return this.adminService.banUser(id)
  }

  @Patch('users/:id/activate')
  activateUser(@Param('id', ParseUUIDPipe) id: string) {
    return this.adminService.activateUser(id)
  }
}
