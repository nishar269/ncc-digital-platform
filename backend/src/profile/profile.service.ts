import {
    Injectable,
    NotFoundException,
    ForbiddenException,
    BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma';
import { UserRole } from '@prisma/client';
import {
    UpdateProfileDto,
    UpdateCadetProfileDto,
    UpdateMedicalInfoDto,
} from './dto';

@Injectable()
export class ProfileService {
    // Maximum profile edits allowed per year for cadets
    private readonly MAX_PROFILE_EDITS_PER_YEAR = 2;

    constructor(private prisma: PrismaService) { }

    /**
     * Get current user's profile
     */
    async getMyProfile(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                unit: {
                    select: {
                        id: true,
                        code: true,
                        name: true,
                        battalion: true,
                    },
                },
                college: {
                    select: {
                        id: true,
                        code: true,
                        name: true,
                    },
                },
                cadetProfile: true,
            },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        // Remove sensitive data
        const { passwordHash, refreshToken, ...profile } = user;
        return profile;
    }

    /**
     * Get user profile by ID (for ANO/Admin viewing cadets)
     */
    async getProfileById(requesterId: string, targetUserId: string) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (!requester) {
            throw new NotFoundException('Requester not found');
        }

        const targetUser = await this.prisma.user.findUnique({
            where: { id: targetUserId },
            include: {
                unit: {
                    select: {
                        id: true,
                        code: true,
                        name: true,
                        battalion: true,
                    },
                },
                college: {
                    select: {
                        id: true,
                        code: true,
                        name: true,
                    },
                },
                cadetProfile: true,
                documents: {
                    where: { isArchived: false },
                    select: {
                        id: true,
                        type: true,
                        name: true,
                        isVerified: true,
                        createdAt: true,
                    },
                },
            },
        });

        if (!targetUser) {
            throw new NotFoundException('User not found');
        }

        // Check authorization
        const canView = this.canViewProfile(requester, targetUser);
        if (!canView) {
            throw new ForbiddenException('You do not have permission to view this profile');
        }

        // Remove sensitive data
        const { passwordHash, refreshToken, ...profile } = targetUser;

        // Mask medical info for non-authorized users
        if (!this.canViewMedicalInfo(requester, targetUser) && profile.cadetProfile) {
            profile.cadetProfile = {
                ...profile.cadetProfile,
                allergies: null,
                medicalConditions: null,
                medications: null,
                doctorContact: null,
                healthInsurance: null,
            };
        }

        return profile;
    }

    /**
     * Update own profile
     */
    async updateMyProfile(userId: string, dto: UpdateProfileDto) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        // Check edit limit for cadets
        if (
            user.role === UserRole.JUNIOR_CADET ||
            user.role === UserRole.SENIOR_CADET
        ) {
            await this.checkEditLimit(user);
        }

        const updatedUser = await this.prisma.user.update({
            where: { id: userId },
            data: {
                ...dto,
                dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : undefined,
                profileEditCount: { increment: 1 },
                lastProfileEditAt: new Date(),
            },
            include: {
                unit: {
                    select: {
                        id: true,
                        code: true,
                        name: true,
                        battalion: true,
                    },
                },
                college: {
                    select: {
                        id: true,
                        code: true,
                        name: true,
                    },
                },
                cadetProfile: true,
            },
        });

        // Log audit
        await this.logAudit(userId, 'UPDATE_PROFILE', 'User', userId);

        const { passwordHash, refreshToken, ...profile } = updatedUser;
        return profile;
    }

    /**
     * Update cadet extended profile
     */
    async updateCadetProfile(userId: string, dto: UpdateCadetProfileDto) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { cadetProfile: true },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        // Check edit limit for cadets
        if (
            user.role === UserRole.JUNIOR_CADET ||
            user.role === UserRole.SENIOR_CADET
        ) {
            await this.checkEditLimit(user);
        }

        let cadetProfile;

        if (user.cadetProfile) {
            // Update existing
            cadetProfile = await this.prisma.cadetProfile.update({
                where: { userId },
                data: dto,
            });
        } else {
            // Create new
            cadetProfile = await this.prisma.cadetProfile.create({
                data: {
                    userId,
                    ...dto,
                },
            });
        }

        // Increment edit count
        await this.prisma.user.update({
            where: { id: userId },
            data: {
                profileEditCount: { increment: 1 },
                lastProfileEditAt: new Date(),
            },
        });

        // Log audit
        await this.logAudit(userId, 'UPDATE_CADET_PROFILE', 'CadetProfile', cadetProfile.id);

        return cadetProfile;
    }

    /**
     * Update medical info (cadet's own or ANO editing)
     */
    async updateMedicalInfo(
        requesterId: string,
        targetUserId: string,
        dto: UpdateMedicalInfoDto,
    ) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        const targetUser = await this.prisma.user.findUnique({
            where: { id: targetUserId },
            include: { cadetProfile: true },
        });

        if (!requester || !targetUser) {
            throw new NotFoundException('User not found');
        }

        // Only self or ANO/Admin can update medical info
        if (
            requesterId !== targetUserId &&
            requester.role !== UserRole.ANO &&
            requester.role !== UserRole.SUPER_ADMIN
        ) {
            throw new ForbiddenException('You cannot update this medical info');
        }

        let cadetProfile;

        if (targetUser.cadetProfile) {
            cadetProfile = await this.prisma.cadetProfile.update({
                where: { userId: targetUserId },
                data: dto,
            });
        } else {
            cadetProfile = await this.prisma.cadetProfile.create({
                data: {
                    userId: targetUserId,
                    ...dto,
                },
            });
        }

        // Log audit
        await this.logAudit(
            requesterId,
            'UPDATE_MEDICAL_INFO',
            'CadetProfile',
            cadetProfile.id,
        );

        return { message: 'Medical info updated successfully' };
    }

    /**
     * Acknowledge code of conduct
     */
    async acknowledgeConductCode(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { cadetProfile: true },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        if (user.cadetProfile) {
            await this.prisma.cadetProfile.update({
                where: { userId },
                data: {
                    conductAcknowledged: true,
                    conductAcknowledgedAt: new Date(),
                },
            });
        } else {
            await this.prisma.cadetProfile.create({
                data: {
                    userId,
                    conductAcknowledged: true,
                    conductAcknowledgedAt: new Date(),
                },
            });
        }

        // Log audit
        await this.logAudit(userId, 'ACKNOWLEDGE_CONDUCT', 'User', userId);

        return { message: 'Code of conduct acknowledged successfully' };
    }

    /**
     * Get all cadets (for ANO/Admin)
     */
    async getAllCadets(
        requesterId: string,
        query: {
            page?: number;
            limit?: number;
            search?: string;
            wing?: string;
            year?: number;
            unitId?: string;
            collegeId?: string;
        },
    ) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (!requester) {
            throw new NotFoundException('Requester not found');
        }

        // Only ANO and Admin can list cadets
        if (
            requester.role !== UserRole.ANO &&
            requester.role !== UserRole.SUPER_ADMIN
        ) {
            throw new ForbiddenException('You do not have permission to list cadets');
        }

        const page = query.page || 1;
        const limit = Math.min(query.limit || 20, 100);
        const skip = (page - 1) * limit;

        const where: any = {
            isActive: true,
            archivedAt: null,
            role: {
                in: [UserRole.JUNIOR_CADET, UserRole.SENIOR_CADET],
            },
        };

        // Filter by unit for ANO
        if (requester.role === UserRole.ANO && requester.unitId) {
            where.unitId = requester.unitId;
        }

        // Additional filters
        if (query.unitId) where.unitId = query.unitId;
        if (query.collegeId) where.collegeId = query.collegeId;
        if (query.wing) where.wing = query.wing;
        if (query.year) where.enrollmentYear = query.year;

        // Search
        if (query.search) {
            where.OR = [
                { firstName: { contains: query.search, mode: 'insensitive' } },
                { lastName: { contains: query.search, mode: 'insensitive' } },
                { regimentalNumber: { contains: query.search, mode: 'insensitive' } },
            ];
        }

        const [cadets, total] = await Promise.all([
            this.prisma.user.findMany({
                where,
                skip,
                take: limit,
                orderBy: { lastName: 'asc' },
                select: {
                    id: true,
                    regimentalNumber: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                    phone: true,
                    role: true,
                    wing: true,
                    rank: true,
                    enrollmentYear: true,
                    profileImage: true,
                    isVerified: true,
                    unit: {
                        select: {
                            id: true,
                            name: true,
                            code: true,
                        },
                    },
                    college: {
                        select: {
                            id: true,
                            name: true,
                            code: true,
                        },
                    },
                },
            }),
            this.prisma.user.count({ where }),
        ]);

        return {
            data: cadets,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
                hasNextPage: page * limit < total,
                hasPreviousPage: page > 1,
            },
        };
    }

    /**
     * Get remaining edit count for user
     */
    async getRemainingEdits(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        // ANO and Admin have unlimited edits
        if (
            user.role === UserRole.ANO ||
            user.role === UserRole.SUPER_ADMIN
        ) {
            return { remainingEdits: -1, unlimited: true };
        }

        const currentYear = new Date().getFullYear();
        const lastEditYear = user.lastProfileEditAt?.getFullYear();

        // Reset count if new year
        if (lastEditYear !== currentYear) {
            return {
                remainingEdits: this.MAX_PROFILE_EDITS_PER_YEAR,
                unlimited: false,
            };
        }

        const remaining = Math.max(
            0,
            this.MAX_PROFILE_EDITS_PER_YEAR - user.profileEditCount,
        );

        return { remainingEdits: remaining, unlimited: false };
    }

    // ============ Helper Methods ============

    private async checkEditLimit(user: any) {
        const currentYear = new Date().getFullYear();
        const lastEditYear = user.lastProfileEditAt?.getFullYear();

        // Reset if new year
        if (lastEditYear !== currentYear) {
            await this.prisma.user.update({
                where: { id: user.id },
                data: { profileEditCount: 0 },
            });
            return;
        }

        if (user.profileEditCount >= this.MAX_PROFILE_EDITS_PER_YEAR) {
            throw new BadRequestException(
                `You have reached the maximum profile edit limit (${this.MAX_PROFILE_EDITS_PER_YEAR}) for this year`,
            );
        }
    }

    private canViewProfile(requester: any, target: any): boolean {
        // Can view own profile
        if (requester.id === target.id) return true;

        // Super Admin can view all
        if (requester.role === UserRole.SUPER_ADMIN) return true;

        // ANO can view cadets in their unit
        if (
            requester.role === UserRole.ANO &&
            requester.unitId === target.unitId
        ) {
            return true;
        }

        // Senior cadets can view junior cadets in their unit
        if (
            requester.role === UserRole.SENIOR_CADET &&
            requester.unitId === target.unitId &&
            target.role === UserRole.JUNIOR_CADET
        ) {
            return true;
        }

        return false;
    }

    private canViewMedicalInfo(requester: any, target: any): boolean {
        // Can view own medical info
        if (requester.id === target.id) return true;

        // ANO and Admin can view all medical info
        if (
            requester.role === UserRole.ANO ||
            requester.role === UserRole.SUPER_ADMIN
        ) {
            return true;
        }

        return false;
    }

    private async logAudit(
        userId: string,
        action: string,
        entityType: string,
        entityId: string,
    ) {
        await this.prisma.auditLog.create({
            data: {
                userId,
                action,
                entityType,
                entityId,
            },
        });
    }
}
