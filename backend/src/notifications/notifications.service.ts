import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma';
import { NotificationPriority } from '@prisma/client';
import {
    CreateNotificationDto,
    NotificationQueryDto,
    MarkNotificationsReadDto,
} from './dto';

@Injectable()
export class NotificationsService {
    constructor(private prisma: PrismaService) { }

    /**
     * Create a notification
     */
    async createNotification(dto: CreateNotificationDto) {
        return this.prisma.notification.create({
            data: {
                userId: dto.userId,
                title: dto.title,
                message: dto.message,
                type: dto.type,
                priority: dto.priority || NotificationPriority.MEDIUM,
                data: dto.data,
            },
        });
    }

    /**
     * Create multiple notifications (bulk)
     */
    async createBulkNotifications(
        userIds: string[],
        title: string,
        message: string,
        type: string,
        priority: NotificationPriority = NotificationPriority.MEDIUM,
        data?: any,
    ) {
        return this.prisma.notification.createMany({
            data: userIds.map((userId) => ({
                userId,
                title,
                message,
                type,
                priority,
                data,
            })),
        });
    }

    /**
     * Get user's notifications
     */
    async getNotifications(userId: string, query: NotificationQueryDto) {
        const page = query.page || 1;
        const limit = Math.min(query.limit || 20, 100);
        const skip = (page - 1) * limit;

        const where: any = { userId };

        if (query.isRead !== undefined) {
            where.isRead = query.isRead;
        }

        if (query.type) {
            where.type = query.type;
        }

        const [notifications, total, unreadCount] = await Promise.all([
            this.prisma.notification.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.notification.count({ where }),
            this.prisma.notification.count({
                where: { userId, isRead: false },
            }),
        ]);

        return {
            data: notifications,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
                unreadCount,
            },
        };
    }

    /**
     * Get unread count
     */
    async getUnreadCount(userId: string) {
        const count = await this.prisma.notification.count({
            where: {
                userId,
                isRead: false,
            },
        });

        return { count };
    }

    /**
     * Mark notifications as read
     */
    async markAsRead(userId: string, dto: MarkNotificationsReadDto) {
        if (dto.all) {
            // Mark all as read
            await this.prisma.notification.updateMany({
                where: { userId, isRead: false },
                data: { isRead: true, readAt: new Date() },
            });

            return { message: 'All notifications marked as read' };
        }

        if (dto.notificationIds && dto.notificationIds.length > 0) {
            await this.prisma.notification.updateMany({
                where: {
                    id: { in: dto.notificationIds },
                    userId,
                },
                data: { isRead: true, readAt: new Date() },
            });

            return { message: `${dto.notificationIds.length} notifications marked as read` };
        }

        return { message: 'No notifications specified' };
    }

    /**
     * Mark a single notification as read
     */
    async markSingleAsRead(userId: string, notificationId: string) {
        const notification = await this.prisma.notification.findUnique({
            where: { id: notificationId },
        });

        if (!notification) {
            throw new NotFoundException('Notification not found');
        }

        if (notification.userId !== userId) {
            throw new NotFoundException('Notification not found');
        }

        await this.prisma.notification.update({
            where: { id: notificationId },
            data: { isRead: true, readAt: new Date() },
        });

        return { message: 'Notification marked as read' };
    }

    /**
     * Delete a notification
     */
    async deleteNotification(userId: string, notificationId: string) {
        const notification = await this.prisma.notification.findUnique({
            where: { id: notificationId },
        });

        if (!notification) {
            throw new NotFoundException('Notification not found');
        }

        if (notification.userId !== userId) {
            throw new NotFoundException('Notification not found');
        }

        await this.prisma.notification.delete({
            where: { id: notificationId },
        });

        return { message: 'Notification deleted' };
    }

    /**
     * Delete all read notifications (cleanup)
     */
    async deleteReadNotifications(userId: string) {
        const result = await this.prisma.notification.deleteMany({
            where: {
                userId,
                isRead: true,
            },
        });

        return { message: `${result.count} read notifications deleted` };
    }

    /**
     * Cleanup old notifications (for scheduled job)
     */
    async cleanupOldNotifications(daysOld: number = 30) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysOld);

        const result = await this.prisma.notification.deleteMany({
            where: {
                createdAt: { lt: cutoffDate },
                isRead: true,
            },
        });

        return { deleted: result.count };
    }
}
