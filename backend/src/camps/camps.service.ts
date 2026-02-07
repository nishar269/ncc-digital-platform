import {
    Injectable,
    NotFoundException,
    ForbiddenException,
    BadRequestException,
    ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma';
import { UserRole, CampStatus, ApplicationStatus, AttendanceStatus } from '@prisma/client';
import {
    CreateCampDto,
    UpdateCampDto,
    ApplyForCampDto,
    ProcessApplicationDto,
    CampQueryDto,
    ApplicationQueryDto,
} from './dto';

interface EligibilityRules {
    minAttendancePerc?: number;
    eligibleWings?: string[];
    eligibleRoles?: string[];
    kitRequirements?: string[];
}

@Injectable()
export class CampsService {
    constructor(private prisma: PrismaService) { }

    /**
     * Create a new camp
     */
    async createCamp(creatorId: string, dto: CreateCampDto) {
        const creator = await this.prisma.user.findUnique({
            where: { id: creatorId },
        });

        if (!creator) {
            throw new NotFoundException('User not found');
        }

        // Only ANO or Admin can create camps
        if (creator.role !== UserRole.ANO && creator.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can create camps');
        }

        // Validate dates
        const startDate = new Date(dto.startDate);
        const endDate = new Date(dto.endDate);

        if (startDate >= endDate) {
            throw new BadRequestException('End date must be after start date');
        }

        if (dto.registrationEnd) {
            const deadline = new Date(dto.registrationEnd);
            if (deadline >= startDate) {
                throw new BadRequestException('Registration deadline must be before start date');
            }
        }

        const camp = await this.prisma.camp.create({
            data: {
                name: dto.name,
                type: dto.type,
                description: dto.description,
                location: dto.location,
                startDate,
                endDate,
                registrationStart: dto.registrationStart ? new Date(dto.registrationStart) : null,
                registrationEnd: dto.registrationEnd ? new Date(dto.registrationEnd) : null,
                maxParticipants: dto.maxParticipants,
                eligibilityRules: dto.eligibilityRules || {},
                status: CampStatus.UPCOMING,
                createdBy: creatorId,
                unitId: dto.unitId || creator.unitId,
            },
        });

        // Log audit
        await this.logAudit(creatorId, 'CREATE_CAMP', 'Camp', camp.id);

        return camp;
    }

    /**
     * Get all camps with filtering
     */
    async getCamps(requesterId: string, query: CampQueryDto) {
        const page = query.page || 1;
        const limit = Math.min(query.limit || 20, 100);
        const skip = (page - 1) * limit;

        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        const where: any = {};

        // Apply filters
        if (query.type) where.type = query.type;
        if (query.status) where.status = query.status;
        if (query.startDate) {
            where.startDate = { gte: new Date(query.startDate) };
        }
        if (query.endDate) {
            where.endDate = { lte: new Date(query.endDate) };
        }
        if (query.search) {
            where.OR = [
                { name: { contains: query.search, mode: 'insensitive' } },
                { location: { contains: query.search, mode: 'insensitive' } },
            ];
        }

        // For non-admin, filter by unit or show all unit-agnostic camps
        if (requester?.role !== UserRole.SUPER_ADMIN) {
            where.OR = [
                { unitId: requester?.unitId },
                { unitId: null },
            ];
        }

        const [camps, total] = await Promise.all([
            this.prisma.camp.findMany({
                where,
                skip,
                take: limit,
                orderBy: { startDate: 'asc' },
                include: {
                    _count: {
                        select: { applications: true },
                    },
                    unit: {
                        select: { id: true, name: true, code: true },
                    },
                },
            }),
            this.prisma.camp.count({ where }),
        ]);

        // Map to include participant count
        const campsWithCount = camps.map((camp) => ({
            ...camp,
            applicationCount: camp._count.applications,
        }));

        return {
            data: campsWithCount,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * Get a single camp by ID
     */
    async getCampById(campId: string) {
        const camp = await this.prisma.camp.findUnique({
            where: { id: campId },
            include: {
                _count: {
                    select: { applications: true },
                },
                unit: {
                    select: { id: true, name: true, code: true },
                },
            },
        });

        if (!camp) {
            throw new NotFoundException('Camp not found');
        }

        // Get approved count
        const approvedCount = await this.prisma.campApplication.count({
            where: {
                campId,
                status: ApplicationStatus.APPROVED,
            },
        });

        return {
            ...camp,
            applicationCount: camp._count.applications,
            approvedCount,
            slotsRemaining: camp.maxParticipants ? camp.maxParticipants - approvedCount : null,
        };
    }

    /**
     * Update a camp
     */
    async updateCamp(requesterId: string, campId: string, dto: UpdateCampDto) {
        const camp = await this.prisma.camp.findUnique({
            where: { id: campId },
        });

        if (!camp) {
            throw new NotFoundException('Camp not found');
        }

        // Only creator or admin can update
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (camp.createdBy !== requesterId && requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('You cannot update this camp');
        }

        // Validate dates if provided
        if (dto.startDate && dto.endDate) {
            if (new Date(dto.startDate) >= new Date(dto.endDate)) {
                throw new BadRequestException('End date must be after start date');
            }
        }

        const updateData: any = { ...dto };
        if (dto.startDate) updateData.startDate = new Date(dto.startDate);
        if (dto.endDate) updateData.endDate = new Date(dto.endDate);
        if (dto.registrationStart) updateData.registrationStart = new Date(dto.registrationStart);
        if (dto.registrationEnd) updateData.registrationEnd = new Date(dto.registrationEnd);

        const updated = await this.prisma.camp.update({
            where: { id: campId },
            data: updateData,
        });

        await this.logAudit(requesterId, 'UPDATE_CAMP', 'Camp', campId);

        return updated;
    }

    /**
     * Delete (cancel) a camp
     */
    async deleteCamp(requesterId: string, campId: string) {
        const camp = await this.prisma.camp.findUnique({
            where: { id: campId },
        });

        if (!camp) {
            throw new NotFoundException('Camp not found');
        }

        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only Admin can delete camps');
        }

        // Soft delete by setting status to CANCELLED
        await this.prisma.camp.update({
            where: { id: campId },
            data: { status: CampStatus.CANCELLED },
        });

        await this.logAudit(requesterId, 'CANCEL_CAMP', 'Camp', campId);

        return { message: 'Camp cancelled successfully' };
    }

    /**
     * Apply for a camp
     */
    async applyForCamp(userId: string, campId: string, dto: ApplyForCampDto) {
        const [user, camp] = await Promise.all([
            this.prisma.user.findUnique({ where: { id: userId } }),
            this.prisma.camp.findUnique({
                where: { id: campId },
            }),
        ]);

        if (!user) {
            throw new NotFoundException('User not found');
        }

        if (!camp) {
            throw new NotFoundException('Camp not found');
        }

        // Check camp status
        if (camp.status !== CampStatus.UPCOMING) {
            throw new BadRequestException('Camp is not open for applications');
        }

        // Check registration period
        const now = new Date();
        if (camp.registrationStart && now < camp.registrationStart) {
            throw new BadRequestException('Registration has not started yet');
        }
        if (camp.registrationEnd && now > camp.registrationEnd) {
            throw new BadRequestException('Registration deadline has passed');
        }

        // Check max participants
        const approvedCount = await this.prisma.campApplication.count({
            where: {
                campId,
                status: ApplicationStatus.APPROVED,
            },
        });

        if (camp.maxParticipants && approvedCount >= camp.maxParticipants) {
            throw new BadRequestException('Camp is full');
        }

        // Check eligibility
        const eligibilityRules = camp.eligibilityRules as EligibilityRules | null;
        let isEligible = true;
        let attendancePerc = 0;

        if (eligibilityRules) {
            // Check wing eligibility
            if (eligibilityRules.eligibleWings?.length && user.wing) {
                if (!eligibilityRules.eligibleWings.includes(user.wing)) {
                    throw new BadRequestException(`This camp is not available for ${user.wing} wing`);
                }
            }

            // Check role eligibility
            if (eligibilityRules.eligibleRoles?.length) {
                if (!eligibilityRules.eligibleRoles.includes(user.role)) {
                    throw new BadRequestException('You are not eligible for this camp based on your role');
                }
            }

            // Check attendance percentage
            if (eligibilityRules.minAttendancePerc && eligibilityRules.minAttendancePerc > 0) {
                const attendanceStats = await this.calculateUserAttendance(userId);
                attendancePerc = attendanceStats.percentage;
                if (attendancePerc < eligibilityRules.minAttendancePerc) {
                    isEligible = false;
                    // Still allow application but mark as not eligible
                }
            }
        }

        // Check existing application
        const existingApplication = await this.prisma.campApplication.findFirst({
            where: { campId, userId },
        });

        if (existingApplication) {
            throw new ConflictException('You have already applied for this camp');
        }

        const application = await this.prisma.campApplication.create({
            data: {
                campId,
                userId,
                status: ApplicationStatus.PENDING,
                remarks: dto.remarks,
                attendancePerc,
                isEligible,
            },
            include: {
                camp: true,
            },
        });

        await this.logAudit(userId, 'APPLY_CAMP', 'CampApplication', application.id);

        return application;
    }

    /**
     * Get user's camp applications
     */
    async getMyApplications(userId: string, query: ApplicationQueryDto) {
        const page = query.page || 1;
        const limit = Math.min(query.limit || 20, 100);
        const skip = (page - 1) * limit;

        const where: any = { userId };
        if (query.status) where.status = query.status;

        const [applications, total] = await Promise.all([
            this.prisma.campApplication.findMany({
                where,
                skip,
                take: limit,
                orderBy: { appliedAt: 'desc' },
                include: {
                    camp: true,
                },
            }),
            this.prisma.campApplication.count({ where }),
        ]);

        return {
            data: applications,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * Get applications for a camp (ANO/Admin)
     */
    async getCampApplications(requesterId: string, campId: string, query: ApplicationQueryDto) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (requester?.role !== UserRole.ANO && requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can view camp applications');
        }

        const page = query.page || 1;
        const limit = Math.min(query.limit || 50, 100);
        const skip = (page - 1) * limit;

        const where: any = { campId };
        if (query.status) where.status = query.status;

        const [applications, total] = await Promise.all([
            this.prisma.campApplication.findMany({
                where,
                skip,
                take: limit,
                orderBy: { appliedAt: 'desc' },
                include: {
                    user: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            regimentalNumber: true,
                            wing: true,
                            rank: true,
                            profileImage: true,
                        },
                    },
                },
            }),
            this.prisma.campApplication.count({ where }),
        ]);

        return {
            data: applications,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * Process an application (approve/reject)
     */
    async processApplication(
        requesterId: string,
        applicationId: string,
        dto: ProcessApplicationDto,
    ) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (requester?.role !== UserRole.ANO && requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can process applications');
        }

        const application = await this.prisma.campApplication.findUnique({
            where: { id: applicationId },
            include: { camp: true },
        });

        if (!application) {
            throw new NotFoundException('Application not found');
        }

        if (application.status !== ApplicationStatus.PENDING) {
            throw new BadRequestException('Application has already been processed');
        }

        // Check if approving and camp is full
        if (dto.status === ApplicationStatus.APPROVED) {
            const approvedCount = await this.prisma.campApplication.count({
                where: {
                    campId: application.campId,
                    status: ApplicationStatus.APPROVED,
                },
            });

            if (application.camp.maxParticipants && approvedCount >= application.camp.maxParticipants) {
                throw new BadRequestException('Camp is at maximum capacity');
            }
        }

        const updated = await this.prisma.campApplication.update({
            where: { id: applicationId },
            data: {
                status: dto.status,
                remarks: dto.remarks,
                reviewedBy: requesterId,
                reviewedAt: new Date(),
            },
            include: {
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        regimentalNumber: true,
                    },
                },
                camp: true,
            },
        });

        await this.logAudit(requesterId, 'PROCESS_APPLICATION', 'CampApplication', applicationId);

        return updated;
    }

    /**
     * Withdraw own application
     */
    async withdrawApplication(userId: string, applicationId: string) {
        const application = await this.prisma.campApplication.findUnique({
            where: { id: applicationId },
            include: { camp: true },
        });

        if (!application) {
            throw new NotFoundException('Application not found');
        }

        if (application.userId !== userId) {
            throw new ForbiddenException('You can only withdraw your own application');
        }

        if (application.status === ApplicationStatus.APPROVED) {
            // Check if camp has started
            if (new Date() >= application.camp.startDate) {
                throw new BadRequestException('Cannot withdraw after camp has started');
            }
        }

        await this.prisma.campApplication.delete({
            where: { id: applicationId },
        });

        await this.logAudit(userId, 'WITHDRAW_APPLICATION', 'CampApplication', applicationId);

        return { message: 'Application withdrawn successfully' };
    }

    /**
     * Get camp statistics
     */
    async getCampStats(requesterId: string, campId: string) {
        const camp = await this.prisma.camp.findUnique({
            where: { id: campId },
        });

        if (!camp) {
            throw new NotFoundException('Camp not found');
        }

        const applications = await this.prisma.campApplication.findMany({
            where: { campId },
        });

        const totalApplications = applications.length;
        const approvedCount = applications.filter((a) => a.status === ApplicationStatus.APPROVED).length;
        const pendingCount = applications.filter((a) => a.status === ApplicationStatus.PENDING).length;
        const rejectedCount = applications.filter((a) => a.status === ApplicationStatus.REJECTED).length;
        const waitlistedCount = applications.filter((a) => a.status === ApplicationStatus.WAITLISTED).length;
        const slotsRemaining = camp.maxParticipants ? camp.maxParticipants - approvedCount : null;

        return {
            totalApplications,
            approvedCount,
            pendingCount,
            rejectedCount,
            waitlistedCount,
            slotsRemaining,
        };
    }

    /**
     * Update camp status automatically
     */
    async updateCampStatuses() {
        const now = new Date();

        // Update UPCOMING to ONGOING
        await this.prisma.camp.updateMany({
            where: {
                status: CampStatus.UPCOMING,
                startDate: { lte: now },
            },
            data: { status: CampStatus.ONGOING },
        });

        // Update ONGOING to COMPLETED
        await this.prisma.camp.updateMany({
            where: {
                status: CampStatus.ONGOING,
                endDate: { lt: now },
            },
            data: { status: CampStatus.COMPLETED },
        });
    }

    // ============ Helper Methods ============

    private async calculateUserAttendance(userId: string): Promise<{ percentage: number; totalDays: number }> {
        const currentYear = new Date().getFullYear();
        const startDate = new Date(currentYear, 0, 1);
        const endDate = new Date();

        const attendances = await this.prisma.attendance.findMany({
            where: {
                userId,
                date: { gte: startDate, lte: endDate },
            },
        });

        const totalDays = attendances.length;
        const presentDays = attendances.filter(
            (a) => a.status === AttendanceStatus.PRESENT || a.status === AttendanceStatus.LATE
        ).length;

        const percentage = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 100;

        return { percentage, totalDays };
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
