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
import { AnnouncementsService } from './announcements.service';
import { ClerkAuthGuard, RolesGuard } from '../auth/guards';
import { CurrentUser, Roles } from '../auth/decorators';
import { UserRole, NotificationPriority } from '@prisma/client';
import { CreateAnnouncementDto, UpdateAnnouncementDto } from './dto';

@Controller('announcements')
@UseGuards(ClerkAuthGuard, RolesGuard)
export class AnnouncementsController {
    constructor(private announcementsService: AnnouncementsService) { }

    /**
     * Create a new announcement
     * POST /announcements
     */
    @Post()
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async createAnnouncement(
        @CurrentUser('id') creatorId: string,
        @Body() dto: CreateAnnouncementDto,
    ) {
        return this.announcementsService.createAnnouncement(creatorId, dto);
    }

    /**
     * Get all announcements
     * GET /announcements
     */
    @Get()
    async getAnnouncements(
        @CurrentUser('id') requesterId: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
        @Query('priority') priority?: NotificationPriority,
        @Query('isPublished') isPublished?: string,
        @Query('isPinned') isPinned?: string,
        @Query('search') search?: string,
    ) {
        return this.announcementsService.getAnnouncements(requesterId, {
            page: page ? parseInt(page) : undefined,
            limit: limit ? parseInt(limit) : undefined,
            priority,
            isPublished: isPublished === 'true' ? true : isPublished === 'false' ? false : undefined,
            isPinned: isPinned === 'true' ? true : isPinned === 'false' ? false : undefined,
            search,
        });
    }

    /**
     * Get a single announcement
     * GET /announcements/:id
     */
    @Get(':id')
    async getAnnouncementById(
        @Param('id') announcementId: string,
        @CurrentUser('id') requesterId: string,
    ) {
        return this.announcementsService.getAnnouncementById(announcementId, requesterId);
    }

    /**
     * Update an announcement
     * PUT /announcements/:id
     */
    @Put(':id')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async updateAnnouncement(
        @CurrentUser('id') requesterId: string,
        @Param('id') announcementId: string,
        @Body() dto: UpdateAnnouncementDto,
    ) {
        return this.announcementsService.updateAnnouncement(requesterId, announcementId, dto);
    }

    /**
     * Delete an announcement
     * DELETE /announcements/:id
     */
    @Delete(':id')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async deleteAnnouncement(
        @CurrentUser('id') requesterId: string,
        @Param('id') announcementId: string,
    ) {
        return this.announcementsService.deleteAnnouncement(requesterId, announcementId);
    }

    /**
     * Toggle pin status
     * PUT /announcements/:id/pin
     */
    @Put(':id/pin')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async togglePin(
        @CurrentUser('id') requesterId: string,
        @Param('id') announcementId: string,
    ) {
        return this.announcementsService.togglePin(requesterId, announcementId);
    }

    /**
     * Toggle publish status
     * PUT /announcements/:id/publish
     */
    @Put(':id/publish')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async togglePublish(
        @CurrentUser('id') requesterId: string,
        @Param('id') announcementId: string,
    ) {
        return this.announcementsService.togglePublish(requesterId, announcementId);
    }
}
