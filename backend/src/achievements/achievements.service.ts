import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma';
import { UserRole } from '@prisma/client';
import {
    CreateAchievementDto,
    UpdateAchievementDto,
    AchievementQueryDto,
    AchievementType,
} from './dto';

@Injectable()
export class AchievementsService {
    constructor(private prisma: PrismaService) { }

    /**
     * Create a new achievement
     */
    async createAchievement(creatorId: string, dto: CreateAchievementDto) {
        const creator = await this.prisma.user.findUnique({
            where: { id: creatorId },
            select: { role: true },
        });

        if (!creator) {
            throw new NotFoundException('User not found');
        }

        // Determine the target user - either specified userId (for ANO) or the creator
        let targetUserId = creatorId;

        if (dto.userId && dto.userId !== creatorId) {
            // Only ANO or Admin can add achievements for other users
            if (creator.role !== UserRole.ANO && creator.role !== UserRole.SUPER_ADMIN) {
                throw new ForbiddenException('Only ANO or Admin can add achievements for other users');
            }

            // Verify target user exists
            const targetUser = await this.prisma.user.findUnique({
                where: { id: dto.userId },
            });

            if (!targetUser) {
                throw new NotFoundException('Target user not found');
            }

            targetUserId = dto.userId;
        }

        const achievement = await this.prisma.achievement.create({
            data: {
                userId: targetUserId,
                title: dto.title,
                description: dto.description,
                date: new Date(dto.date),
                type: dto.type,
                imagePath: dto.imagePath,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        regimentalNumber: true,
                        profileImage: true,
                    },
                },
            },
        });

        // Log audit
        await this.logAudit(creatorId, 'CREATE_ACHIEVEMENT', 'Achievement', achievement.id, {
            targetUserId,
            title: dto.title,
        });

        return achievement;
    }

    /**
     * Get all achievements with filtering
     */
    async getAchievements(requesterId: string, query: AchievementQueryDto) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true },
        });

        if (!requester) {
            throw new NotFoundException('User not found');
        }

        const page = query.page || 1;
        const limit = Math.min(query.limit || 20, 100);
        const skip = (page - 1) * limit;

        // Build where clause
        const where: any = {};

        // Regular users can only see their own achievements
        if (requester.role === UserRole.JUNIOR_CADET) {
            where.userId = requesterId;
        } else if (query.userId) {
            where.userId = query.userId;
        }

        if (query.type) {
            where.type = query.type;
        }

        if (query.search) {
            where.OR = [
                { title: { contains: query.search, mode: 'insensitive' } },
                { description: { contains: query.search, mode: 'insensitive' } },
            ];
        }

        const [achievements, total] = await Promise.all([
            this.prisma.achievement.findMany({
                where,
                skip,
                take: limit,
                orderBy: { date: 'desc' },
                include: {
                    user: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            regimentalNumber: true,
                            profileImage: true,
                        },
                    },
                },
            }),
            this.prisma.achievement.count({ where }),
        ]);

        return {
            data: achievements,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * Get a single achievement by ID
     */
    async getAchievementById(requesterId: string, achievementId: string) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true },
        });

        const achievement = await this.prisma.achievement.findUnique({
            where: { id: achievementId },
            include: {
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        regimentalNumber: true,
                        profileImage: true,
                        wing: true,
                        rank: true,
                    },
                },
            },
        });

        if (!achievement) {
            throw new NotFoundException('Achievement not found');
        }

        // Regular users can only see their own achievements
        if (
            requester?.role === UserRole.JUNIOR_CADET &&
            achievement.userId !== requesterId
        ) {
            throw new ForbiddenException('You can only view your own achievements');
        }

        return achievement;
    }

    /**
     * Update an achievement
     */
    async updateAchievement(
        requesterId: string,
        achievementId: string,
        dto: UpdateAchievementDto
    ) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true },
        });

        const achievement = await this.prisma.achievement.findUnique({
            where: { id: achievementId },
        });

        if (!achievement) {
            throw new NotFoundException('Achievement not found');
        }

        // Only the owner or ANO/Admin can update
        const isOwner = achievement.userId === requesterId;
        const isAdmin = requester?.role === UserRole.ANO || requester?.role === UserRole.SUPER_ADMIN;

        if (!isOwner && !isAdmin) {
            throw new ForbiddenException('You cannot update this achievement');
        }

        const updatedAchievement = await this.prisma.achievement.update({
            where: { id: achievementId },
            data: {
                ...(dto.title && { title: dto.title }),
                ...(dto.description !== undefined && { description: dto.description }),
                ...(dto.date && { date: new Date(dto.date) }),
                ...(dto.type && { type: dto.type }),
                ...(dto.imagePath !== undefined && { imagePath: dto.imagePath }),
            },
            include: {
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        regimentalNumber: true,
                        profileImage: true,
                    },
                },
            },
        });

        await this.logAudit(requesterId, 'UPDATE_ACHIEVEMENT', 'Achievement', achievementId, dto);

        return updatedAchievement;
    }

    /**
     * Delete an achievement
     */
    async deleteAchievement(requesterId: string, achievementId: string) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true },
        });

        const achievement = await this.prisma.achievement.findUnique({
            where: { id: achievementId },
        });

        if (!achievement) {
            throw new NotFoundException('Achievement not found');
        }

        // Only the owner or Admin can delete
        const isOwner = achievement.userId === requesterId;
        const isAdmin = requester?.role === UserRole.SUPER_ADMIN;

        if (!isOwner && !isAdmin) {
            throw new ForbiddenException('You cannot delete this achievement');
        }

        await this.prisma.achievement.delete({
            where: { id: achievementId },
        });

        await this.logAudit(requesterId, 'DELETE_ACHIEVEMENT', 'Achievement', achievementId);

        return { message: 'Achievement deleted successfully' };
    }

    /**
     * Get achievement statistics
     */
    async getAchievementStats(requesterId: string, userId?: string) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true },
        });

        // Determine whose stats to show
        let targetUserId = requesterId;
        if (userId && (requester?.role === UserRole.ANO || requester?.role === UserRole.SUPER_ADMIN)) {
            targetUserId = userId;
        }

        const achievements = await this.prisma.achievement.findMany({
            where: { userId: targetUserId },
        });

        // Count by type
        const byType = achievements.reduce((acc, achievement) => {
            acc[achievement.type] = (acc[achievement.type] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        // Count by year
        const byYear = achievements.reduce((acc, achievement) => {
            const year = achievement.date.getFullYear().toString();
            acc[year] = (acc[year] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return {
            total: achievements.length,
            byType,
            byYear,
        };
    }

    /**
     * Get recent achievements for homepage/dashboard
     */
    async getRecentAchievements(limit: number = 10) {
        return this.prisma.achievement.findMany({
            take: limit,
            orderBy: { createdAt: 'desc' },
            include: {
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        regimentalNumber: true,
                        profileImage: true,
                        wing: true,
                    },
                },
            },
        });
    }

    private async logAudit(
        userId: string,
        action: string,
        entityType: string,
        entityId: string,
        data?: any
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
