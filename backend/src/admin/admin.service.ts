import {
    Injectable,
    NotFoundException,
    ForbiddenException,
    BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma';
import { UserRole, Wing } from '@prisma/client';
import {
    QueryUsersDto,
    UpdateUserRoleDto,
    UpdateUserStatusDto,
    BulkUpdateUsersDto,
    AdminUpdateUserDto,
} from './dto';

@Injectable()
export class AdminService {
    constructor(private prisma: PrismaService) { }

    /**
     * Get all users/cadets
     */
    async getUsers(requesterId: string, query: QueryUsersDto) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (requester?.role !== UserRole.ANO && requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can view users');
        }

        const page = query.page || 1;
        const limit = Math.min(query.limit || 20, 100);
        const skip = (page - 1) * limit;

        const where: any = {};

        // ANO can only see users from their unit
        if (requester.role === UserRole.ANO) {
            where.unitId = requester.unitId;
        }

        if (query.search) {
            where.OR = [
                { firstName: { contains: query.search, mode: 'insensitive' } },
                { lastName: { contains: query.search, mode: 'insensitive' } },
                { regimentalNumber: { contains: query.search, mode: 'insensitive' } },
                { email: { contains: query.search, mode: 'insensitive' } },
            ];
        }

        if (query.role) where.role = query.role;
        if (query.wing) where.wing = query.wing;
        if (query.unitId) where.unitId = query.unitId;
        if (query.collegeId) where.collegeId = query.collegeId;
        if (query.isActive !== undefined) {
            where.archivedAt = query.isActive ? null : { not: null };
        }

        const [users, total] = await Promise.all([
            this.prisma.user.findMany({
                where,
                skip,
                take: limit,
                orderBy: [{ role: 'asc' }, { firstName: 'asc' }],
                select: {
                    id: true,
                    regimentalNumber: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                    role: true,
                    wing: true,
                    rank: true,
                    profileImage: true,
                    enrollmentYear: true,
                    createdAt: true,
                    archivedAt: true,
                    unit: {
                        select: { id: true, name: true, code: true },
                    },
                    college: {
                        select: { id: true, name: true },
                    },
                },
            }),
            this.prisma.user.count({ where }),
        ]);

        return {
            data: users,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * Get user by ID with full details
     */
    async getUserById(requesterId: string, userId: string) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (requester?.role !== UserRole.ANO && requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can view user details');
        }

        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                regimentalNumber: true,
                firstName: true,
                lastName: true,
                email: true,
                phone: true,
                role: true,
                gender: true,
                dateOfBirth: true,
                bloodGroup: true,
                wing: true,
                rank: true,
                enrollmentYear: true,
                profileImage: true,
                createdAt: true,
                updatedAt: true,
                archivedAt: true,
                unit: {
                    select: { id: true, name: true, code: true },
                },
                college: {
                    select: { id: true, name: true },
                },
                cadetProfile: true,
                _count: {
                    select: {
                        attendances: true,
                        documents: true,
                        campApplications: true,
                        requests: true,
                    },
                },
            },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        // ANO can only view users from their unit
        if (requester.role === UserRole.ANO && user.unit?.id !== requester.unitId) {
            throw new ForbiddenException('You can only view users from your unit');
        }

        return user;
    }

    /**
     * Update user (Admin)
     */
    async updateUser(requesterId: string, userId: string, dto: AdminUpdateUserDto) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only Admin can update users');
        }

        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        const updated = await this.prisma.user.update({
            where: { id: userId },
            data: dto,
            select: {
                id: true,
                regimentalNumber: true,
                firstName: true,
                lastName: true,
                email: true,
                role: true,
                wing: true,
                rank: true,
            },
        });

        await this.logAudit(requesterId, 'ADMIN_UPDATE_USER', 'User', userId, dto);

        return updated;
    }

    /**
     * Update user role
     */
    async updateUserRole(requesterId: string, userId: string, dto: UpdateUserRoleDto) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only Admin can change user roles');
        }

        // Prevent self role change
        if (requesterId === userId) {
            throw new BadRequestException('Cannot change your own role');
        }

        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        const updated = await this.prisma.user.update({
            where: { id: userId },
            data: { role: dto.role },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                role: true,
            },
        });

        await this.logAudit(requesterId, 'UPDATE_USER_ROLE', 'User', userId, {
            previousRole: user.role,
            newRole: dto.role,
        });

        return updated;
    }

    /**
     * Activate/Deactivate user
     */
    async updateUserStatus(requesterId: string, userId: string, dto: UpdateUserStatusDto) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (requester?.role !== UserRole.SUPER_ADMIN && requester?.role !== UserRole.ANO) {
            throw new ForbiddenException('Only ANO or Admin can change user status');
        }

        if (requesterId === userId) {
            throw new BadRequestException('Cannot change your own status');
        }

        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        // ANO can only deactivate cadets from their unit
        if (requester.role === UserRole.ANO) {
            if (user.unitId !== requester.unitId) {
                throw new ForbiddenException('You can only manage users from your unit');
            }
            if (user.role === UserRole.ANO || user.role === UserRole.SUPER_ADMIN) {
                throw new ForbiddenException('Cannot deactivate ANO or Admin');
            }
        }

        const updated = await this.prisma.user.update({
            where: { id: userId },
            data: {
                archivedAt: dto.isActive ? null : new Date(),
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                archivedAt: true,
            },
        });

        await this.logAudit(requesterId, dto.isActive ? 'ACTIVATE_USER' : 'DEACTIVATE_USER', 'User', userId, {
            reason: dto.reason,
        });

        return updated;
    }

    /**
     * Bulk update users
     */
    async bulkUpdateUsers(requesterId: string, dto: BulkUpdateUsersDto) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only Admin can perform bulk updates');
        }

        if (!dto.userIds.length) {
            throw new BadRequestException('No users specified');
        }

        const updateData: any = {};
        if (dto.role) updateData.role = dto.role;
        if (dto.isActive !== undefined) {
            updateData.archivedAt = dto.isActive ? null : new Date();
        }
        if (dto.unitId) updateData.unitId = dto.unitId;

        const result = await this.prisma.user.updateMany({
            where: { id: { in: dto.userIds } },
            data: updateData,
        });

        await this.logAudit(requesterId, 'BULK_UPDATE_USERS', 'User', dto.userIds.join(','), dto);

        return { updated: result.count };
    }

    /**
     * Get dashboard statistics
     */
    async getDashboardStats(requesterId: string) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (requester?.role !== UserRole.ANO && requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can view statistics');
        }

        const where: any = {};
        if (requester.role === UserRole.ANO) {
            where.unitId = requester.unitId;
        }

        const [
            totalUsers,
            totalCadets,
            totalANOs,
            activeUsers,
            byWing,
            pendingRequests,
            upcomingCamps,
        ] = await Promise.all([
            this.prisma.user.count({ where }),
            this.prisma.user.count({
                where: {
                    ...where,
                    role: { in: [UserRole.JUNIOR_CADET, UserRole.SENIOR_CADET] },
                },
            }),
            this.prisma.user.count({
                where: { ...where, role: UserRole.ANO },
            }),
            this.prisma.user.count({
                where: { ...where, archivedAt: null },
            }),
            this.prisma.user.groupBy({
                by: ['wing'],
                where,
                _count: { id: true },
            }),
            this.prisma.request.count({
                where: requester.role === UserRole.ANO
                    ? { user: { unitId: requester.unitId }, status: 'PENDING' }
                    : { status: 'PENDING' },
            }),
            this.prisma.camp.count({
                where: { status: 'UPCOMING' },
            }),
        ]);

        return {
            totalUsers,
            totalCadets,
            totalANOs,
            activeUsers,
            inactiveUsers: totalUsers - activeUsers,
            byWing: byWing.map((item) => ({
                wing: item.wing || 'Unassigned',
                count: item._count.id,
            })),
            pendingRequests,
            upcomingCamps,
        };
    }

    /**
     * Get units list
     */
    async getUnits() {
        return this.prisma.unit.findMany({
            orderBy: { name: 'asc' },
            select: {
                id: true,
                code: true,
                name: true,
                battalion: true,
                location: true,
                _count: {
                    select: { users: true },
                },
            },
        });
    }

    /**
     * Get colleges list
     */
    async getColleges() {
        return this.prisma.college.findMany({
            orderBy: { name: 'asc' },
            select: {
                id: true,
                code: true,
                name: true,
                address: true,
                _count: {
                    select: { users: true },
                },
            },
        });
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
