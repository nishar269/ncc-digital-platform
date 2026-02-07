import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma';
import { UserRole } from '@prisma/client';
import {
    CreateDisciplinaryRecordDto,
    UpdateDisciplinaryRecordDto,
    DisciplinaryQueryDto,
    DisciplinaryStatus,
} from './dto';

@Injectable()
export class DisciplinaryService {
    constructor(private prisma: PrismaService) { }

    /**
     * Create a new disciplinary record (ANO/Admin only)
     */
    async createRecord(recorderId: string, dto: CreateDisciplinaryRecordDto) {
        const recorder = await this.prisma.user.findUnique({
            where: { id: recorderId },
            select: { role: true },
        });

        if (!recorder) {
            throw new NotFoundException('User not found');
        }

        // Only ANO or Admin can create disciplinary records
        if (recorder.role !== UserRole.ANO && recorder.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can create disciplinary records');
        }

        // Verify target user exists
        const targetUser = await this.prisma.user.findUnique({
            where: { id: dto.userId },
        });

        if (!targetUser) {
            throw new NotFoundException('Target user not found');
        }

        const record = await this.prisma.disciplinaryRecord.create({
            data: {
                userId: dto.userId,
                incident: dto.incident,
                date: new Date(dto.date),
                actionTaken: dto.actionTaken,
                status: dto.status || DisciplinaryStatus.PENDING,
                remarks: dto.remarks,
                recordedBy: recorderId,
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
        await this.logAudit(recorderId, 'CREATE_DISCIPLINARY_RECORD', 'DisciplinaryRecord', record.id, {
            targetUserId: dto.userId,
            incident: dto.incident,
        });

        return record;
    }

    /**
     * Get all disciplinary records (ANO/Admin only)
     */
    async getRecords(requesterId: string, query: DisciplinaryQueryDto) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true },
        });

        if (!requester) {
            throw new NotFoundException('User not found');
        }

        // Only ANO or Admin can view disciplinary records
        if (requester.role !== UserRole.ANO && requester.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can view disciplinary records');
        }

        const page = query.page || 1;
        const limit = Math.min(query.limit || 20, 100);
        const skip = (page - 1) * limit;

        // Build where clause
        const where: any = {};

        if (query.userId) {
            where.userId = query.userId;
        }

        if (query.status) {
            where.status = query.status;
        }

        if (query.search) {
            where.OR = [
                { incident: { contains: query.search, mode: 'insensitive' } },
                { remarks: { contains: query.search, mode: 'insensitive' } },
            ];
        }

        const [records, total] = await Promise.all([
            this.prisma.disciplinaryRecord.findMany({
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
                            wing: true,
                        },
                    },
                },
            }),
            this.prisma.disciplinaryRecord.count({ where }),
        ]);

        return {
            data: records,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * Get a single disciplinary record
     */
    async getRecordById(requesterId: string, recordId: string) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true },
        });

        // Only ANO or Admin can view
        if (requester?.role !== UserRole.ANO && requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can view disciplinary records');
        }

        const record = await this.prisma.disciplinaryRecord.findUnique({
            where: { id: recordId },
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

        if (!record) {
            throw new NotFoundException('Disciplinary record not found');
        }

        // Get recorder info
        const recorder = await this.prisma.user.findUnique({
            where: { id: record.recordedBy },
            select: {
                id: true,
                firstName: true,
                lastName: true,
            },
        });

        return {
            ...record,
            recorder,
        };
    }

    /**
     * Update a disciplinary record
     */
    async updateRecord(
        requesterId: string,
        recordId: string,
        dto: UpdateDisciplinaryRecordDto
    ) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true },
        });

        // Only ANO or Admin can update
        if (requester?.role !== UserRole.ANO && requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can update disciplinary records');
        }

        const record = await this.prisma.disciplinaryRecord.findUnique({
            where: { id: recordId },
        });

        if (!record) {
            throw new NotFoundException('Disciplinary record not found');
        }

        const updatedRecord = await this.prisma.disciplinaryRecord.update({
            where: { id: recordId },
            data: {
                ...(dto.incident && { incident: dto.incident }),
                ...(dto.date && { date: new Date(dto.date) }),
                ...(dto.actionTaken !== undefined && { actionTaken: dto.actionTaken }),
                ...(dto.status && { status: dto.status }),
                ...(dto.remarks !== undefined && { remarks: dto.remarks }),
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

        await this.logAudit(requesterId, 'UPDATE_DISCIPLINARY_RECORD', 'DisciplinaryRecord', recordId, dto);

        return updatedRecord;
    }

    /**
     * Resolve a disciplinary record
     */
    async resolveRecord(requesterId: string, recordId: string, resolution: string) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true },
        });

        if (requester?.role !== UserRole.ANO && requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can resolve disciplinary records');
        }

        const record = await this.prisma.disciplinaryRecord.findUnique({
            where: { id: recordId },
        });

        if (!record) {
            throw new NotFoundException('Disciplinary record not found');
        }

        if (record.status === DisciplinaryStatus.RESOLVED) {
            throw new ForbiddenException('This record is already resolved');
        }

        const updatedRecord = await this.prisma.disciplinaryRecord.update({
            where: { id: recordId },
            data: {
                status: DisciplinaryStatus.RESOLVED,
                actionTaken: resolution,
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
            },
        });

        await this.logAudit(requesterId, 'RESOLVE_DISCIPLINARY_RECORD', 'DisciplinaryRecord', recordId, {
            resolution,
        });

        return updatedRecord;
    }

    /**
     * Delete a disciplinary record (Super Admin only)
     */
    async deleteRecord(requesterId: string, recordId: string) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true },
        });

        // Only Super Admin can delete
        if (requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only Super Admin can delete disciplinary records');
        }

        const record = await this.prisma.disciplinaryRecord.findUnique({
            where: { id: recordId },
        });

        if (!record) {
            throw new NotFoundException('Disciplinary record not found');
        }

        await this.prisma.disciplinaryRecord.delete({
            where: { id: recordId },
        });

        await this.logAudit(requesterId, 'DELETE_DISCIPLINARY_RECORD', 'DisciplinaryRecord', recordId);

        return { message: 'Disciplinary record deleted successfully' };
    }

    /**
     * Get disciplinary statistics
     */
    async getStats(requesterId: string) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true },
        });

        if (requester?.role !== UserRole.ANO && requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can view disciplinary statistics');
        }

        const [total, pending, resolved] = await Promise.all([
            this.prisma.disciplinaryRecord.count(),
            this.prisma.disciplinaryRecord.count({ where: { status: 'PENDING' } }),
            this.prisma.disciplinaryRecord.count({ where: { status: 'RESOLVED' } }),
        ]);

        // Get recent records
        const recentRecords = await this.prisma.disciplinaryRecord.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: {
                user: {
                    select: {
                        firstName: true,
                        lastName: true,
                        regimentalNumber: true,
                    },
                },
            },
        });

        return {
            total,
            pending,
            resolved,
            recentRecords,
        };
    }

    /**
     * Check if user has pending disciplinary actions
     * Used for camp eligibility checks
     */
    async hasPendingActions(userId: string): Promise<boolean> {
        const count = await this.prisma.disciplinaryRecord.count({
            where: {
                userId,
                status: 'PENDING',
            },
        });
        return count > 0;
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
