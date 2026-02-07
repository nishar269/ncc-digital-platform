import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma';
import { UserRole, NotificationPriority } from '@prisma/client';
import {
    CreateAnnouncementDto,
    UpdateAnnouncementDto,
    AnnouncementQueryDto,
} from './dto';

@Injectable()
export class AnnouncementsService {
    constructor(private prisma: PrismaService) { }

    /**
     * Create a new announcement
     */
    async createAnnouncement(creatorId: string, dto: CreateAnnouncementDto) {
        const creator = await this.prisma.user.findUnique({
            where: { id: creatorId },
        });

        if (!creator) {
            throw new NotFoundException('User not found');
        }

        // Only ANO or Admin can create announcements
        if (creator.role !== UserRole.ANO && creator.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can create announcements');
        }

        const announcement = await this.prisma.announcement.create({
            data: {
                title: dto.title,
                content: dto.content,
                priority: dto.priority || NotificationPriority.MEDIUM,
                targetRoles: dto.targetRoles || [],
                publishedAt: dto.isPublished ? (dto.publishedAt ? new Date(dto.publishedAt) : new Date()) : null,
                expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
                isPublished: dto.isPublished ?? false,
                isPinned: dto.isPinned ?? false,
                createdBy: creatorId,
            },
            include: {
                creator: {
                    select: { id: true, firstName: true, lastName: true },
                },
            },
        });

        // Create notifications for target users if published
        if (announcement.isPublished) {
            await this.notifyUsers(announcement.id, announcement.targetRoles as UserRole[], announcement.title);
        }

        await this.logAudit(creatorId, 'CREATE_ANNOUNCEMENT', 'Announcement', announcement.id);

        return announcement;
    }

    /**
     * Get all announcements for a user based on their role
     */
    async getAnnouncements(requesterId: string, query: AnnouncementQueryDto) {
        const page = query.page || 1;
        const limit = Math.min(query.limit || 20, 100);
        const skip = (page - 1) * limit;

        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        const where: any = {};

        // Admin can see all, others see only published and role-targeted
        if (requester?.role !== UserRole.SUPER_ADMIN && requester?.role !== UserRole.ANO) {
            where.isPublished = true;
            where.OR = [
                { targetRoles: { isEmpty: true } },
                { targetRoles: { has: requester?.role } },
            ];
            // Exclude expired
            where.OR = [
                ...where.OR,
                { expiresAt: null },
                { expiresAt: { gt: new Date() } },
            ];
        } else {
            // Filters for admin/ANO
            if (query.isPublished !== undefined) {
                where.isPublished = query.isPublished;
            }
        }

        if (query.priority) where.priority = query.priority;
        if (query.isPinned !== undefined) where.isPinned = query.isPinned;
        if (query.search) {
            where.OR = [
                { title: { contains: query.search, mode: 'insensitive' } },
                { content: { contains: query.search, mode: 'insensitive' } },
            ];
        }

        const [announcements, total] = await Promise.all([
            this.prisma.announcement.findMany({
                where,
                skip,
                take: limit,
                orderBy: [
                    { isPinned: 'desc' },
                    { publishedAt: 'desc' },
                    { createdAt: 'desc' },
                ],
                include: {
                    creator: {
                        select: { id: true, firstName: true, lastName: true },
                    },
                },
            }),
            this.prisma.announcement.count({ where }),
        ]);

        return {
            data: announcements,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * Get a single announcement
     */
    async getAnnouncementById(announcementId: string, requesterId: string) {
        const announcement = await this.prisma.announcement.findUnique({
            where: { id: announcementId },
            include: {
                creator: {
                    select: { id: true, firstName: true, lastName: true },
                },
            },
        });

        if (!announcement) {
            throw new NotFoundException('Announcement not found');
        }

        // Check access
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (requester?.role !== UserRole.SUPER_ADMIN && requester?.role !== UserRole.ANO) {
            if (!announcement.isPublished) {
                throw new ForbiddenException('This announcement is not published');
            }
            if (announcement.targetRoles.length > 0 && !announcement.targetRoles.includes(requester?.role as UserRole)) {
                throw new ForbiddenException('You do not have access to this announcement');
            }
        }

        return announcement;
    }

    /**
     * Update an announcement
     */
    async updateAnnouncement(requesterId: string, announcementId: string, dto: UpdateAnnouncementDto) {
        const announcement = await this.prisma.announcement.findUnique({
            where: { id: announcementId },
        });

        if (!announcement) {
            throw new NotFoundException('Announcement not found');
        }

        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        // Only creator or admin can update
        if (announcement.createdBy !== requesterId && requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('You cannot update this announcement');
        }

        const wasPublished = announcement.isPublished;

        const updateData: any = { ...dto };
        if (dto.publishedAt) updateData.publishedAt = new Date(dto.publishedAt);
        if (dto.expiresAt) updateData.expiresAt = new Date(dto.expiresAt);

        // If publishing for first time, set publishedAt
        if (dto.isPublished && !wasPublished) {
            updateData.publishedAt = new Date();
        }

        const updated = await this.prisma.announcement.update({
            where: { id: announcementId },
            data: updateData,
            include: {
                creator: {
                    select: { id: true, firstName: true, lastName: true },
                },
            },
        });

        // Notify if just published
        if (dto.isPublished && !wasPublished) {
            await this.notifyUsers(updated.id, updated.targetRoles as UserRole[], updated.title);
        }

        await this.logAudit(requesterId, 'UPDATE_ANNOUNCEMENT', 'Announcement', announcementId);

        return updated;
    }

    /**
     * Delete an announcement
     */
    async deleteAnnouncement(requesterId: string, announcementId: string) {
        const announcement = await this.prisma.announcement.findUnique({
            where: { id: announcementId },
        });

        if (!announcement) {
            throw new NotFoundException('Announcement not found');
        }

        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (announcement.createdBy !== requesterId && requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('You cannot delete this announcement');
        }

        await this.prisma.announcement.delete({
            where: { id: announcementId },
        });

        await this.logAudit(requesterId, 'DELETE_ANNOUNCEMENT', 'Announcement', announcementId);

        return { message: 'Announcement deleted successfully' };
    }

    /**
     * Toggle pin status
     */
    async togglePin(requesterId: string, announcementId: string) {
        const announcement = await this.prisma.announcement.findUnique({
            where: { id: announcementId },
        });

        if (!announcement) {
            throw new NotFoundException('Announcement not found');
        }

        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (requester?.role !== UserRole.ANO && requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can pin announcements');
        }

        const updated = await this.prisma.announcement.update({
            where: { id: announcementId },
            data: { isPinned: !announcement.isPinned },
        });

        return updated;
    }

    /**
     * Publish/Unpublish an announcement
     */
    async togglePublish(requesterId: string, announcementId: string) {
        const announcement = await this.prisma.announcement.findUnique({
            where: { id: announcementId },
        });

        if (!announcement) {
            throw new NotFoundException('Announcement not found');
        }

        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (announcement.createdBy !== requesterId && requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('You cannot publish/unpublish this announcement');
        }

        const wasPublished = announcement.isPublished;

        const updated = await this.prisma.announcement.update({
            where: { id: announcementId },
            data: {
                isPublished: !announcement.isPublished,
                publishedAt: !announcement.isPublished ? new Date() : announcement.publishedAt,
            },
        });

        // Notify if just published
        if (!wasPublished && updated.isPublished) {
            await this.notifyUsers(updated.id, updated.targetRoles as UserRole[], updated.title);
        }

        return updated;
    }

    // ============ Helper Methods ============

    private async notifyUsers(announcementId: string, targetRoles: UserRole[], title: string) {
        // Get target users
        const where: any = {};
        if (targetRoles.length > 0) {
            where.role = { in: targetRoles };
        }

        const users = await this.prisma.user.findMany({
            where,
            select: { id: true },
        });

        // Create notifications in batch
        if (users.length > 0) {
            await this.prisma.notification.createMany({
                data: users.map((user) => ({
                    userId: user.id,
                    title: 'New Announcement',
                    message: title,
                    type: 'ANNOUNCEMENT',
                    priority: NotificationPriority.MEDIUM,
                    data: { announcementId },
                })),
            });
        }
    }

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
