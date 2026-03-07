import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
} from '@nestjs/common';
import { CalendarService } from './calendar.service';
import { ClerkAuthGuard, RolesGuard } from '../auth/guards';
import { CurrentUser, Roles } from '../auth/decorators';
import { UserRole } from '@prisma/client';
import { CreateCalendarEventDto, UpdateCalendarEventDto } from './dto';

@Controller('calendar')
@UseGuards(ClerkAuthGuard, RolesGuard)
export class CalendarController {
    constructor(private calendarService: CalendarService) { }

    /**
     * Create a new calendar event
     * POST /calendar
     */
    @Post()
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async createEvent(
        @CurrentUser('id') creatorId: string,
        @Body() dto: CreateCalendarEventDto,
    ) {
        return this.calendarService.createEvent(creatorId, dto);
    }

    /**
     * Get calendar events
     * GET /calendar
     */
    @Get()
    async getEvents(
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
        @Query('eventType') eventType?: string,
        @Query('month') month?: string,
        @Query('year') year?: string,
    ) {
        return this.calendarService.getEvents({
            startDate,
            endDate,
            eventType,
            month: month ? parseInt(month) : undefined,
            year: year ? parseInt(year) : undefined,
        });
    }

    /**
     * Get upcoming events
     * GET /calendar/upcoming
     */
    @Get('upcoming')
    async getUpcomingEvents(@Query('limit') limit?: string) {
        return this.calendarService.getUpcomingEvents(limit ? parseInt(limit) : 10);
    }

    /**
     * Get events grouped by date for a month
     * GET /calendar/month/:year/:month
     */
    @Get('month/:year/:month')
    async getEventsGroupedByDate(
        @Param('year') year: string,
        @Param('month') month: string,
    ) {
        return this.calendarService.getEventsGroupedByDate(parseInt(year), parseInt(month));
    }

    /**
     * Get a single event
     * GET /calendar/:id
     */
    @Get(':id')
    async getEventById(@Param('id') eventId: string) {
        return this.calendarService.getEventById(eventId);
    }

    /**
     * Update an event
     * PUT /calendar/:id
     */
    @Put(':id')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async updateEvent(
        @CurrentUser('id') requesterId: string,
        @Param('id') eventId: string,
        @Body() dto: UpdateCalendarEventDto,
    ) {
        return this.calendarService.updateEvent(requesterId, eventId, dto);
    }

    /**
     * Delete an event
     * DELETE /calendar/:id
     */
    @Delete(':id')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async deleteEvent(
        @CurrentUser('id') requesterId: string,
        @Param('id') eventId: string,
    ) {
        return this.calendarService.deleteEvent(requesterId, eventId);
    }
}
