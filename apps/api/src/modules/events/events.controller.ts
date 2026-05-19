import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common'
import { EventsService } from './events.service'
import { Public } from '@/common/decorators/public.decorator'
import { CurrentUser, JwtPayload } from '@/common/decorators/current-user.decorator'
import { ZodValidationPipe } from '@/common/pipes/zod-validation.pipe'
import {
  CreateEventSchema,
  UpdateEventSchema,
  EventsQuerySchema,
  RsvpStatusEnum,
  type CreateEventDto,
  type UpdateEventDto,
  type EventsQuery,
} from '@libertin/types'

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Public()
  @Get()
  findAll(@Query(new ZodValidationPipe(EventsQuerySchema)) query: EventsQuery) {
    return this.eventsService.findAll(query)
  }

  @Public()
  @Get('featured')
  findFeatured() {
    return this.eventsService.findFeatured()
  }

  @Public()
  @Get('upcoming')
  findUpcoming() {
    return this.eventsService.findUpcoming()
  }

  @Public()
  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.eventsService.findBySlug(slug)
  }

  @Post()
  create(
    @CurrentUser() user: JwtPayload,
    @Body(new ZodValidationPipe(CreateEventSchema)) dto: CreateEventDto,
  ) {
    return this.eventsService.create(user.sub, dto)
  }

  @Patch(':id')
  update(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(UpdateEventSchema)) dto: UpdateEventDto,
  ) {
    return this.eventsService.update(id, user.sub, dto)
  }

  @Post(':id/rsvp')
  @HttpCode(HttpStatus.NO_CONTENT)
  rsvp(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('status', new ZodValidationPipe(RsvpStatusEnum)) status: 'going' | 'interested' | 'not_going',
  ) {
    return this.eventsService.rsvp(id, user.sub, status)
  }
}
