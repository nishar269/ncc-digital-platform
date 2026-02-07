import {
    Injectable,
    NotFoundException,
    ForbiddenException,
    BadRequestException,
    ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma';
import { UserRole, AttendanceType, AttendanceStatus } from '@prisma/client';
import {
    MarkAttendanceDto,
    BulkMarkAttendanceDto,
    UpdateAttendanceDto,
    AttendanceQueryDto,
    OfflineSyncDto,
} from './dto';

@Injectable()
export class AttendanceService {
    // Configurable thresholds
    private readonly THRESHOLDS = {
        C_CERTIFICATE: 75,
        B_CERTIFICATE: 80,
        CAMP_ELIGIBILITY: 75,
    };

    constructor(private prisma: PrismaService) { }

    /**
     * Mark single attendance record
     */
    async markAttendance(markerId: string, dto: MarkAttendanceDto) {
        // Verify marker has permission
        const marker = await this.verifyMarkerPermission(markerId, dto.userId);

        // Check if already marked
        const existing = await this.prisma.attendance.findFirst({
            where: {
                userId: dto.userId,
                date: new Date(dto.date),
                type: dto.type,
            },
        });

        if (existing) {
            throw new ConflictException(
                'Attendance already marked for this date and type',
            );
        }

        // Create attendance record
        const attendance = await this.prisma.attendance.create({
            data: {
                userId: dto.userId,
                date: new Date(dto.date),
                type: dto.type,
                status: dto.status,
                markedBy: markerId,
                remarks: dto.remarks,
                drillType: dto.drillType,
                instructorId: dto.instructorId,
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

        // Log audit
        await this.logAudit(markerId, 'MARK_ATTENDANCE', 'Attendance', attendance.id);

        return attendance;
    }

    /**
     * Bulk mark attendance (for marking multiple cadets at once)
     */
    async bulkMarkAttendance(markerId: string, dto: BulkMarkAttendanceDto) {
        const marker = await this.prisma.user.findUnique({
            where: { id: markerId },
        });

        if (!marker) {
            throw new NotFoundException('Marker not found');
        }

        // Verify marker can mark attendance
        if (
            marker.role !== UserRole.ANO &&
            marker.role !== UserRole.SENIOR_CADET &&
            marker.role !== UserRole.SUPER_ADMIN
        ) {
            throw new ForbiddenException('You do not have permission to mark attendance');
        }

        const date = new Date(dto.date);
        const results = {
            success: 0,
            failed: 0,
            duplicates: 0,
            errors: [] as string[],
        };

        for (const item of dto.attendances) {
            try {
                // Check existing
                const existing = await this.prisma.attendance.findFirst({
                    where: {
                        userId: item.userId,
                        date: date,
                        type: dto.type,
                    },
                });

                if (existing) {
                    results.duplicates++;
                    continue;
                }

                // Verify the user exists and marker can mark for them
                const cadet = await this.prisma.user.findUnique({
                    where: { id: item.userId },
                });

                if (!cadet) {
                    results.failed++;
                    results.errors.push(`User ${item.userId} not found`);
                    continue;
                }

                // For ANO, check unit
                if (marker.role === UserRole.ANO && marker.unitId !== cadet.unitId) {
                    results.failed++;
                    results.errors.push(`Cannot mark attendance for cadet outside your unit`);
                    continue;
                }

                await this.prisma.attendance.create({
                    data: {
                        userId: item.userId,
                        date: date,
                        type: dto.type,
                        status: item.status,
                        markedBy: markerId,
                        remarks: item.remarks,
                        drillType: dto.drillType,
                    },
                });

                results.success++;
            } catch (error) {
                results.failed++;
                results.errors.push(`Error marking for ${item.userId}: ${error.message}`);
            }
        }

        // Log audit
        await this.logAudit(markerId, 'BULK_MARK_ATTENDANCE', 'Attendance', null, {
            date: dto.date,
            type: dto.type,
            count: results.success,
        });

        return results;
    }

    /**
     * Sync offline attendance records
     */
    async syncOfflineAttendance(markerId: string, dto: OfflineSyncDto) {
        const results = {
            synced: 0,
            skipped: 0,
            failed: 0,
        };

        for (const record of dto.records) {
            try {
                // Check if already exists
                const existing = await this.prisma.attendance.findFirst({
                    where: {
                        userId: record.userId,
                        date: new Date(record.date),
                        type: record.type,
                    },
                });

                if (existing) {
                    results.skipped++;
                    continue;
                }

                await this.prisma.attendance.create({
                    data: {
                        userId: record.userId,
                        date: new Date(record.date),
                        type: record.type,
                        status: record.status,
                        markedBy: markerId,
                        remarks: record.remarks,
                        drillType: record.drillType,
                        instructorId: record.instructorId,
                        syncedAt: new Date(dto.syncTimestamp),
                    },
                });

                results.synced++;
            } catch (error) {
                results.failed++;
            }
        }

        // Log audit
        await this.logAudit(markerId, 'SYNC_OFFLINE_ATTENDANCE', 'Attendance', null, {
            syncTimestamp: dto.syncTimestamp,
            count: results.synced,
        });

        return results;
    }

    /**
     * Update attendance record
     */
    async updateAttendance(
        requesterId: string,
        attendanceId: string,
        dto: UpdateAttendanceDto,
    ) {
        const attendance = await this.prisma.attendance.findUnique({
            where: { id: attendanceId },
            include: { user: true },
        });

        if (!attendance) {
            throw new NotFoundException('Attendance record not found');
        }

        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        // Only the marker, ANO, or Admin can update
        if (
            attendance.markedBy !== requesterId &&
            requester?.role !== UserRole.ANO &&
            requester?.role !== UserRole.SUPER_ADMIN
        ) {
            throw new ForbiddenException('You cannot update this attendance record');
        }

        const updated = await this.prisma.attendance.update({
            where: { id: attendanceId },
            data: dto,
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

        // Log audit
        await this.logAudit(requesterId, 'UPDATE_ATTENDANCE', 'Attendance', attendanceId);

        return updated;
    }

    /**
     * Get attendance for a specific date (for marking page)
     */
    async getAttendanceForDate(
        requesterId: string,
        date: string,
        type: AttendanceType,
    ) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (!requester) {
            throw new NotFoundException('User not found');
        }

        // Get all cadets in unit
        const whereClause: any = {
            isActive: true,
            archivedAt: null,
            role: { in: [UserRole.JUNIOR_CADET, UserRole.SENIOR_CADET] },
        };

        if (requester.role === UserRole.ANO) {
            whereClause.unitId = requester.unitId;
        } else if (requester.role === UserRole.SENIOR_CADET) {
            whereClause.unitId = requester.unitId;
            whereClause.role = UserRole.JUNIOR_CADET;
        }

        const cadets = await this.prisma.user.findMany({
            where: whereClause,
            select: {
                id: true,
                regimentalNumber: true,
                firstName: true,
                lastName: true,
                wing: true,
                rank: true,
                profileImage: true,
            },
            orderBy: { lastName: 'asc' },
        });

        // Get existing attendance for the date
        const existingAttendance = await this.prisma.attendance.findMany({
            where: {
                date: new Date(date),
                type: type,
                userId: { in: cadets.map((c) => c.id) },
            },
        });

        const attendanceMap = new Map(
            existingAttendance.map((a) => [a.userId, a]),
        );

        // Combine data
        const result = cadets.map((cadet) => ({
            ...cadet,
            attendance: attendanceMap.get(cadet.id) || null,
        }));

        const summary = {
            date,
            type,
            totalCadets: cadets.length,
            markedCount: existingAttendance.length,
            presentCount: existingAttendance.filter((a) => a.status === AttendanceStatus.PRESENT).length,
            absentCount: existingAttendance.filter((a) => a.status === AttendanceStatus.ABSENT).length,
            lateCount: existingAttendance.filter((a) => a.status === AttendanceStatus.LATE).length,
            excusedCount: existingAttendance.filter((a) => a.status === AttendanceStatus.EXCUSED).length,
        };

        return { cadets: result, summary };
    }

    /**
     * Get own attendance history
     */
    async getMyAttendance(userId: string, query: AttendanceQueryDto) {
        const page = query.page || 1;
        const limit = Math.min(query.limit || 20, 100);
        const skip = (page - 1) * limit;

        const where: any = { userId };

        if (query.type) where.type = query.type;
        if (query.status) where.status = query.status;
        if (query.startDate || query.endDate) {
            where.date = {};
            if (query.startDate) where.date.gte = new Date(query.startDate);
            if (query.endDate) where.date.lte = new Date(query.endDate);
        }

        const [attendances, total] = await Promise.all([
            this.prisma.attendance.findMany({
                where,
                skip,
                take: limit,
                orderBy: { date: 'desc' },
            }),
            this.prisma.attendance.count({ where }),
        ]);

        return {
            data: attendances,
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
     * Get attendance statistics for a user
     */
    async getAttendanceStats(
        requesterId: string,
        targetUserId: string,
        year?: number,
    ) {
        // Verify access
        if (requesterId !== targetUserId) {
            const requester = await this.prisma.user.findUnique({
                where: { id: requesterId },
            });

            if (
                requester?.role !== UserRole.ANO &&
                requester?.role !== UserRole.SUPER_ADMIN
            ) {
                throw new ForbiddenException('You cannot view this user\'s statistics');
            }
        }

        const currentYear = year || new Date().getFullYear();
        const startDate = new Date(currentYear, 0, 1);
        const endDate = new Date(currentYear, 11, 31);

        const attendances = await this.prisma.attendance.findMany({
            where: {
                userId: targetUserId,
                date: {
                    gte: startDate,
                    lte: endDate,
                },
            },
        });

        // Calculate stats
        const totalDays = attendances.length;
        const presentDays = attendances.filter((a) => a.status === AttendanceStatus.PRESENT).length;
        const absentDays = attendances.filter((a) => a.status === AttendanceStatus.ABSENT).length;
        const lateDays = attendances.filter((a) => a.status === AttendanceStatus.LATE).length;
        const excusedDays = attendances.filter((a) => a.status === AttendanceStatus.EXCUSED).length;

        // Consider PRESENT and LATE as attended for percentage
        const attendedDays = presentDays + lateDays;
        const attendancePercentage = totalDays > 0
            ? Math.round((attendedDays / totalDays) * 100)
            : 0;

        // Monthly breakdown
        const monthlyData: Map<string, { present: number; absent: number; late: number; excused: number }> = new Map();

        for (let i = 0; i < 12; i++) {
            const monthKey = `${currentYear}-${String(i + 1).padStart(2, '0')}`;
            monthlyData.set(monthKey, { present: 0, absent: 0, late: 0, excused: 0 });
        }

        attendances.forEach((a) => {
            const month = a.date.getMonth();
            const monthKey = `${currentYear}-${String(month + 1).padStart(2, '0')}`;
            const data = monthlyData.get(monthKey)!;

            switch (a.status) {
                case AttendanceStatus.PRESENT:
                    data.present++;
                    break;
                case AttendanceStatus.ABSENT:
                    data.absent++;
                    break;
                case AttendanceStatus.LATE:
                    data.late++;
                    break;
                case AttendanceStatus.EXCUSED:
                    data.excused++;
                    break;
            }
        });

        const monthlyBreakdown = Array.from(monthlyData.entries()).map(([month, data]) => {
            const total = data.present + data.absent + data.late + data.excused;
            const attended = data.present + data.late;
            return {
                month,
                present: data.present,
                absent: data.absent,
                late: data.late,
                excused: data.excused,
                total,
                percentage: total > 0 ? Math.round((attended / total) * 100) : 0,
            };
        });

        // Eligibility
        const eligibility = {
            cCertificate: attendancePercentage >= this.THRESHOLDS.C_CERTIFICATE,
            bCertificate: attendancePercentage >= this.THRESHOLDS.B_CERTIFICATE,
            campEligible: attendancePercentage >= this.THRESHOLDS.CAMP_ELIGIBILITY,
        };

        return {
            year: currentYear,
            totalDays,
            presentDays,
            absentDays,
            lateDays,
            excusedDays,
            attendancePercentage,
            monthlyBreakdown,
            eligibility,
            thresholds: this.THRESHOLDS,
        };
    }

    /**
     * Get attendance report for a unit (ANO/Admin)
     */
    async getUnitAttendanceReport(
        requesterId: string,
        startDate: string,
        endDate: string,
    ) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (
            requester?.role !== UserRole.ANO &&
            requester?.role !== UserRole.SUPER_ADMIN
        ) {
            throw new ForbiddenException('Only ANO or Admin can view unit reports');
        }

        const whereClause: any = {
            isActive: true,
            archivedAt: null,
            role: { in: [UserRole.JUNIOR_CADET, UserRole.SENIOR_CADET] },
        };

        if (requester.role === UserRole.ANO) {
            whereClause.unitId = requester.unitId;
        }

        const cadets = await this.prisma.user.findMany({
            where: whereClause,
            select: {
                id: true,
                regimentalNumber: true,
                firstName: true,
                lastName: true,
                wing: true,
                rank: true,
                attendances: {
                    where: {
                        date: {
                            gte: new Date(startDate),
                            lte: new Date(endDate),
                        },
                    },
                },
            },
            orderBy: { lastName: 'asc' },
        });

        const report = cadets.map((cadet) => {
            const total = cadet.attendances.length;
            const present = cadet.attendances.filter((a) => a.status === AttendanceStatus.PRESENT).length;
            const late = cadet.attendances.filter((a) => a.status === AttendanceStatus.LATE).length;
            const absent = cadet.attendances.filter((a) => a.status === AttendanceStatus.ABSENT).length;
            const attended = present + late;
            const percentage = total > 0 ? Math.round((attended / total) * 100) : 0;

            return {
                id: cadet.id,
                regimentalNumber: cadet.regimentalNumber,
                name: `${cadet.firstName} ${cadet.lastName}`,
                wing: cadet.wing,
                rank: cadet.rank,
                totalDays: total,
                presentDays: present,
                lateDays: late,
                absentDays: absent,
                attendancePercentage: percentage,
                eligible: {
                    camp: percentage >= this.THRESHOLDS.CAMP_ELIGIBILITY,
                    cCertificate: percentage >= this.THRESHOLDS.C_CERTIFICATE,
                    bCertificate: percentage >= this.THRESHOLDS.B_CERTIFICATE,
                },
            };
        });

        // Summary
        const summary = {
            totalCadets: cadets.length,
            averageAttendance: report.length > 0
                ? Math.round(report.reduce((sum, r) => sum + r.attendancePercentage, 0) / report.length)
                : 0,
            campEligible: report.filter((r) => r.eligible.camp).length,
            belowThreshold: report.filter((r) => r.attendancePercentage < this.THRESHOLDS.CAMP_ELIGIBILITY).length,
        };

        return { report, summary };
    }

    /**
     * Delete attendance record (Admin only for corrections)
     */
    async deleteAttendance(requesterId: string, attendanceId: string) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only Super Admin can delete attendance records');
        }

        const attendance = await this.prisma.attendance.findUnique({
            where: { id: attendanceId },
        });

        if (!attendance) {
            throw new NotFoundException('Attendance record not found');
        }

        await this.prisma.attendance.delete({
            where: { id: attendanceId },
        });

        // Log audit
        await this.logAudit(requesterId, 'DELETE_ATTENDANCE', 'Attendance', attendanceId);

        return { message: 'Attendance record deleted successfully' };
    }

    // ============ Helper Methods ============

    private async verifyMarkerPermission(markerId: string, targetUserId: string) {
        const marker = await this.prisma.user.findUnique({
            where: { id: markerId },
        });

        if (!marker) {
            throw new NotFoundException('Marker not found');
        }

        // Check if marker can mark attendance
        if (
            marker.role !== UserRole.ANO &&
            marker.role !== UserRole.SENIOR_CADET &&
            marker.role !== UserRole.SUPER_ADMIN
        ) {
            throw new ForbiddenException('You do not have permission to mark attendance');
        }

        const targetUser = await this.prisma.user.findUnique({
            where: { id: targetUserId },
        });

        if (!targetUser) {
            throw new NotFoundException('Target user not found');
        }

        // ANO can only mark for their unit
        if (marker.role === UserRole.ANO && marker.unitId !== targetUser.unitId) {
            throw new ForbiddenException('You can only mark attendance for cadets in your unit');
        }

        // Senior cadet can only mark for junior cadets in same unit
        if (marker.role === UserRole.SENIOR_CADET) {
            if (marker.unitId !== targetUser.unitId) {
                throw new ForbiddenException('You can only mark attendance for cadets in your unit');
            }
            if (targetUser.role !== UserRole.JUNIOR_CADET) {
                throw new ForbiddenException('Senior cadets can only mark attendance for junior cadets');
            }
        }

        return marker;
    }

    private async logAudit(
        userId: string,
        action: string,
        entityType: string,
        entityId: string | null,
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
