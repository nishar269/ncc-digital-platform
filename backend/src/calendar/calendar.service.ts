import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma';
import { UserRole } from '@prisma/client';
import {
    CreateCalendarEventDto,
    UpdateCalendarEventDto,
    CalendarEventQueryDto,
} from './dto';

@Injectable()
export class CalendarService {
    constructor(private prisma: PrismaService) { }

    /**
     * Create a new calendar event
     */
    async createEvent(creatorId: string, dto: CreateCalendarEventDto) {
        const creator = await this.prisma.user.findUnique({
            where: { id: creatorId },
        });

        if (!creator) {
            throw new NotFoundException('User not found');
        }

        // Only ANO or Admin can create events
        if (creator.role !== UserRole.ANO && creator.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can create calendar events');
        }

        const event = await this.prisma.calendarEvent.create({
            data: {
                title: dto.title,
                description: dto.description,
                eventType: dto.eventType,
                startDate: new Date(dto.startDate),
                endDate: dto.endDate ? new Date(dto.endDate) : null,
                allDay: dto.allDay ?? false,
                location: dto.location,
                createdBy: creatorId,
            },
        });

        await this.logAudit(creatorId, 'CREATE_CALENDAR_EVENT', 'CalendarEvent', event.id);

        return event;
    }

    /**
     * Get calendar events
     */
    async getEvents(query: CalendarEventQueryDto) {
        const where: any = {};

        // Filter by date range
        if (query.startDate && query.endDate) {
            where.startDate = {
                gte: new Date(query.startDate),
                lte: new Date(query.endDate),
            };
        } else if (query.month && query.year) {
            // Get events for a specific month
            const startOfMonth = new Date(query.year, query.month - 1, 1);
            const endOfMonth = new Date(query.year, query.month, 0, 23, 59, 59);
            where.OR = [
                {
                    startDate: { gte: startOfMonth, lte: endOfMonth },
                },
                {
                    endDate: { gte: startOfMonth, lte: endOfMonth },
                },
                {
                    AND: [
                        { startDate: { lte: startOfMonth } },
                        { endDate: { gte: endOfMonth } },
                    ],
                },
            ];
        } else {
            // Default: get events from today onwards
            where.startDate = { gte: new Date() };
        }

        if (query.eventType) {
            where.eventType = query.eventType;
        }

        const events = await this.prisma.calendarEvent.findMany({
            where,
            orderBy: { startDate: 'asc' },
        });

        return events;
    }

    /**
     * Get upcoming events (next 30 days)
     */
    async getUpcomingEvents(limit: number = 10) {
        const now = new Date();
        const thirtyDaysLater = new Date();
        thirtyDaysLater.setDate(now.getDate() + 30);

        const events = await this.prisma.calendarEvent.findMany({
            where: {
                startDate: {
                    gte: now,
                    lte: thirtyDaysLater,
                },
            },
            orderBy: { startDate: 'asc' },
            take: limit,
        });

        return events;
    }

    /**
     * Get a single event
     */
    async getEventById(eventId: string) {
        const event = await this.prisma.calendarEvent.findUnique({
            where: { id: eventId },
        });

        if (!event) {
            throw new NotFoundException('Event not found');
        }

        return event;
    }

    /**
     * Update an event
     */
    async updateEvent(requesterId: string, eventId: string, dto: UpdateCalendarEventDto) {
        const event = await this.prisma.calendarEvent.findUnique({
            where: { id: eventId },
        });

        if (!event) {
            throw new NotFoundException('Event not found');
        }

        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        // Only creator or admin can update
        if (event.createdBy !== requesterId && requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('You cannot update this event');
        }

        const updateData: any = { ...dto };
        if (dto.startDate) updateData.startDate = new Date(dto.startDate);
        if (dto.endDate) updateData.endDate = new Date(dto.endDate);

        const updated = await this.prisma.calendarEvent.update({
            where: { id: eventId },
            data: updateData,
        });

        await this.logAudit(requesterId, 'UPDATE_CALENDAR_EVENT', 'CalendarEvent', eventId);

        return updated;
    }

    /**
     * Delete an event
     */
    async deleteEvent(requesterId: string, eventId: string) {
        const event = await this.prisma.calendarEvent.findUnique({
            where: { id: eventId },
        });

        if (!event) {
            throw new NotFoundException('Event not found');
        }

        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (event.createdBy !== requesterId && requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('You cannot delete this event');
        }

        await this.prisma.calendarEvent.delete({
            where: { id: eventId },
        });

        await this.logAudit(requesterId, 'DELETE_CALENDAR_EVENT', 'CalendarEvent', eventId);

        return { message: 'Event deleted successfully' };
    }

    /**
     * Get events grouped by date (for calendar view)
     */
    async getEventsGroupedByDate(year: number, month: number) {
        const startOfMonth = new Date(year, month - 1, 1);
        const endOfMonth = new Date(year, month, 0, 23, 59, 59);

        const events = await this.prisma.calendarEvent.findMany({
            where: {
                OR: [
                    {
                        startDate: { gte: startOfMonth, lte: endOfMonth },
                    },
                    {
                        endDate: { gte: startOfMonth, lte: endOfMonth },
                    },
                ],
            },
            orderBy: { startDate: 'asc' },
        });

        // Group by date
        const grouped: Record<string, any[]> = {};
        events.forEach((event) => {
            const dateKey = event.startDate.toISOString().split('T')[0];
            if (!grouped[dateKey]) {
                grouped[dateKey] = [];
            }
            grouped[dateKey].push(event);
        });

        return {
            year,
            month,
            events: grouped,
        };
    }

    // ============ Helper Methods ============

    private async logAudit(
        userId: string,
        action: string,
        entityType: string,
        entityId: string,
        data?: any,
    ) {
        await this.prisma.auditLog.create({
            data: {
                userId,
                action,
                entityType,
                entityId,
                newData: data,
            },
        });
    }
}
