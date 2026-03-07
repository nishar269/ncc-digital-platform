import {
    Controller,
    Get,
    Put,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
} from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { ClerkAuthGuard } from '../auth/guards';
import { CurrentUser } from '../auth/decorators';
import { MarkNotificationsReadDto } from './dto';

@Controller('notifications')
@UseGuards(ClerkAuthGuard)
export class NotificationsController {
    constructor(private notificationsService: NotificationsService) { }

    /**
     * Get user's notifications
     * GET /notifications
     */
    @Get()
    async getNotifications(
        @CurrentUser('id') userId: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
        @Query('isRead') isRead?: string,
        @Query('type') type?: string,
    ) {
        return this.notificationsService.getNotifications(userId, {
            page: page ? parseInt(page) : undefined,
            limit: limit ? parseInt(limit) : undefined,
            isRead: isRead === 'true' ? true : isRead === 'false' ? false : undefined,
            type,
        });
    }

    /**
     * Get unread count
     * GET /notifications/unread-count
     */
    @Get('unread-count')
    async getUnreadCount(@CurrentUser('id') userId: string) {
        return this.notificationsService.getUnreadCount(userId);
    }

    /**
     * Mark notifications as read
     * PUT /notifications/read
     */
    @Put('read')
    async markAsRead(
        @CurrentUser('id') userId: string,
        @Body() dto: MarkNotificationsReadDto,
    ) {
        return this.notificationsService.markAsRead(userId, dto);
    }

    /**
     * Mark a single notification as read
     * PUT /notifications/:id/read
     */
    @Put(':id/read')
    async markSingleAsRead(
        @CurrentUser('id') userId: string,
        @Param('id') notificationId: string,
    ) {
        return this.notificationsService.markSingleAsRead(userId, notificationId);
    }

    /**
     * Delete a notification
     * DELETE /notifications/:id
     */
    @Delete(':id')
    async deleteNotification(
        @CurrentUser('id') userId: string,
        @Param('id') notificationId: string,
    ) {
        return this.notificationsService.deleteNotification(userId, notificationId);
    }

    /**
     * Delete all read notifications
     * DELETE /notifications/read
     */
    @Delete('read/all')
    async deleteReadNotifications(@CurrentUser('id') userId: string) {
        return this.notificationsService.deleteReadNotifications(userId);
    }
}
