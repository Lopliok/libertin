import { Controller, Get, Query } from '@nestjs/common'
import { SearchService } from './search.service'
import { Public } from '@/common/decorators/public.decorator'

@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Public()
  @Get('users')
  searchUsers(@Query('q') query: string) {
    return this.searchService.searchUsers(query)
  }
}
