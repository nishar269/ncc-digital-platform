import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma';
import { UserRole, Wing } from '@prisma/client';
import {
    SearchCadetsDto,
    AttendanceReportDto,
    CampReportDto,
    CadetSearchResult,
    ComplianceSummary,
    AttendanceReport,
    CampReport,
} from './dto';

@Injectable()
export class ReportsService {
    constructor(private prisma: PrismaService) { }

    /**
     * Advanced search for cadets
     */
    async searchCadets(
        requesterId: string,
        dto: SearchCadetsDto
    ): Promise<{ data: CadetSearchResult[]; total: number; page: number; limit: number }> {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true, unitId: true },
        });

        if (!requester) {
            throw new NotFoundException('Requester not found');
        }

        // Only ANO and Admin can search cadets
        if (requester.role !== UserRole.ANO && requester.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can search cadets');
        }

        const where: any = {};

        // Text search
        if (dto.query) {
            where.OR = [
                { firstName: { contains: dto.query, mode: 'insensitive' } },
                { lastName: { contains: dto.query, mode: 'insensitive' } },
                { regimentalNumber: { contains: dto.query, mode: 'insensitive' } },
                { email: { contains: dto.query, mode: 'insensitive' } },
            ];
        }

        // Filters
        if (dto.role) where.role = dto.role;
        if (dto.wing) where.wing = dto.wing;
        if (dto.unitId) where.unitId = dto.unitId;
        if (dto.collegeId) where.collegeId = dto.collegeId;
        if (dto.enrollmentYear) where.enrollmentYear = dto.enrollmentYear;
        if (dto.isVerified !== undefined) where.isVerified = dto.isVerified;
        if (dto.isActive !== undefined) where.isActive = dto.isActive;

        // If ANO, only show cadets in their unit
        if (requester.role === UserRole.ANO && requester.unitId) {
            where.unitId = requester.unitId;
        }

        const [users, total] = await Promise.all([
            this.prisma.user.findMany({
                where,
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
                    isActive: true,
                    unit: { select: { id: true, name: true, code: true } },
                    college: { select: { id: true, name: true, code: true } },
                },
                orderBy: { [dto.sortBy || 'lastName']: dto.sortOrder || 'asc' },
                skip: ((dto.page || 1) - 1) * (dto.limit || 20),
                take: dto.limit || 20,
            }),
            this.prisma.user.count({ where }),
        ]);

        // Calculate attendance for each user if needed
        const results: CadetSearchResult[] = await Promise.all(
            users.map(async (user) => {
                let attendancePercentage: number | undefined;

                if (dto.minAttendance !== undefined || dto.maxAttendance !== undefined) {
                    const yearStart = new Date(new Date().getFullYear(), 0, 1);
                    const stats = await this.prisma.attendance.groupBy({
                        by: ['status'],
                        where: {
                            userId: user.id,
                            date: { gte: yearStart },
                        },
                        _count: { status: true },
                    });

                    const total = stats.reduce((sum, s) => sum + s._count.status, 0);
                    const present = stats.find(s => s.status === 'PRESENT')?._count.status || 0;
                    attendancePercentage = total > 0 ? Math.round((present / total) * 100) : 0;
                }

                return {
                    id: user.id,
                    regimentalNumber: user.regimentalNumber,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                    phone: user.phone || undefined,
                    role: user.role,
                    wing: user.wing || undefined,
                    rank: user.rank || undefined,
                    enrollmentYear: user.enrollmentYear || undefined,
                    profileImage: user.profileImage || undefined,
                    isVerified: user.isVerified,
                    isActive: user.isActive,
                    unit: user.unit ? { id: user.unit.id, name: user.unit.name, code: user.unit.code } : undefined,
                    college: user.college ? { id: user.college.id, name: user.college.name, code: user.college.code } : undefined,
                    attendancePercentage,
                };
            })
        );

        // Filter by attendance if specified
        let filteredResults = results;
        if (dto.minAttendance !== undefined) {
            filteredResults = filteredResults.filter(
                r => r.attendancePercentage !== undefined && r.attendancePercentage >= dto.minAttendance!
            );
        }
        if (dto.maxAttendance !== undefined) {
            filteredResults = filteredResults.filter(
                r => r.attendancePercentage !== undefined && r.attendancePercentage <= dto.maxAttendance!
            );
        }

        return {
            data: filteredResults,
            total,
            page: dto.page || 1,
            limit: dto.limit || 20,
        };
    }

    /**
     * Get compliance summary dashboard
     */
    async getComplianceSummary(requesterId: string): Promise<ComplianceSummary> {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true, unitId: true },
        });

        if (!requester) {
            throw new NotFoundException('Requester not found');
        }

        if (requester.role !== UserRole.ANO && requester.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can view compliance summary');
        }

        const unitFilter = requester.role === UserRole.ANO && requester.unitId
            ? { unitId: requester.unitId }
            : {};

        // Basic counts
        const [
            totalCadets,
            verifiedCadets,
            activeCadets,
            cadetsWithIdProof,
            cadetsWithMedicalDocs,
            cadetsWithEmergencyContact,
            cadetsWithBloodGroup,
            pendingDisciplinary,
        ] = await Promise.all([
            this.prisma.user.count({ where: { ...unitFilter, role: { not: UserRole.SUPER_ADMIN } } }),
            this.prisma.user.count({ where: { ...unitFilter, isVerified: true } }),
            this.prisma.user.count({ where: { ...unitFilter, isActive: true } }),
            this.prisma.document.groupBy({
                by: ['userId'],
                where: { type: 'IDENTITY_PROOF', user: unitFilter },
            }).then(r => r.length),
            this.prisma.document.groupBy({
                by: ['userId'],
                where: { type: 'MEDICAL', user: unitFilter },
            }).then(r => r.length),
            this.prisma.cadetProfile.count({
                where: {
                    emergencyPhone: { not: null },
                    user: unitFilter,
                },
            }),
            this.prisma.user.count({
                where: {
                    ...unitFilter,
                    bloodGroup: { not: null },
                },
            }),
            this.prisma.disciplinaryRecord.count({
                where: { status: 'PENDING' },
            }),
        ]);

        // Attendance compliance - calculate for all cadets
        const yearStart = new Date(new Date().getFullYear(), 0, 1);
        const cadetsWithAttendance = await this.prisma.user.findMany({
            where: { ...unitFilter, role: { not: UserRole.SUPER_ADMIN } },
            select: {
                id: true,
                wing: true,
                enrollmentYear: true,
                attendances: {
                    where: { date: { gte: yearStart } },
                    select: { status: true },
                },
            },
        });

        let cadetsAbove75 = 0;
        let cadetsBetween50And75 = 0;
        let cadetsBelow50 = 0;

        const wingStats: Record<string, { count: number; totalAttendance: number }> = {};

        cadetsWithAttendance.forEach(cadet => {
            const total = cadet.attendances.length;
            const present = cadet.attendances.filter(a => a.status === 'PRESENT').length;
            const percentage = total > 0 ? (present / total) * 100 : 0;

            if (percentage >= 75) cadetsAbove75++;
            else if (percentage >= 50) cadetsBetween50And75++;
            else cadetsBelow50++;

            // Wing stats
            const wing = cadet.wing || 'UNKNOWN';
            if (!wingStats[wing]) wingStats[wing] = { count: 0, totalAttendance: 0 };
            wingStats[wing].count++;
            wingStats[wing].totalAttendance += percentage;
        });

        const byWing = Object.entries(wingStats).map(([wing, stats]) => ({
            wing,
            count: stats.count,
            avgAttendance: Math.round(stats.totalAttendance / stats.count) || 0,
        }));

        // By enrollment year
        const enrollmentYearStats = await this.prisma.user.groupBy({
            by: ['enrollmentYear'],
            where: { ...unitFilter, enrollmentYear: { not: null } },
            _count: { id: true },
        });

        const byEnrollmentYear = enrollmentYearStats
            .filter(e => e.enrollmentYear)
            .map(e => ({
                year: e.enrollmentYear!,
                count: e._count.id,
            }))
            .sort((a, b) => b.year - a.year);

        return {
            totalCadets,
            verifiedCadets,
            activeCadets,
            cadetsAbove75,
            cadetsBetween50And75,
            cadetsBelow50,
            cadetsWithIdProof,
            cadetsWithMedicalDocs,
            cadetsWithAllDocs: Math.min(cadetsWithIdProof, cadetsWithMedicalDocs),
            cadetsWithEmergencyContact,
            cadetsWithBloodGroup,
            cadetsWithMedicalInfo: cadetsWithBloodGroup,
            pendingDisciplinaryActions: pendingDisciplinary,
            byWing,
            byEnrollmentYear,
        };
    }

    /**
     * Generate attendance report
     */
    async getAttendanceReport(
        requesterId: string,
        dto: AttendanceReportDto
    ): Promise<AttendanceReport> {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true, unitId: true },
        });

        if (!requester) {
            throw new NotFoundException('Requester not found');
        }

        if (requester.role !== UserRole.ANO && requester.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can generate attendance reports');
        }

        const startDate = dto.startDate ? new Date(dto.startDate) : new Date(new Date().getFullYear(), 0, 1);
        const endDate = dto.endDate ? new Date(dto.endDate) : new Date();

        const unitFilter = requester.role === UserRole.ANO && requester.unitId
            ? { unitId: requester.unitId }
            : dto.unitId ? { unitId: dto.unitId } : {};

        const userFilter: any = { ...unitFilter };
        if (dto.wing) userFilter.wing = dto.wing;
        if (dto.collegeId) userFilter.collegeId = dto.collegeId;

        // Get all cadets with their attendance
        const cadets = await this.prisma.user.findMany({
            where: { ...userFilter, role: { not: UserRole.SUPER_ADMIN } },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                regimentalNumber: true,
                attendances: {
                    where: {
                        date: { gte: startDate, lte: endDate },
                    },
                    select: { status: true },
                },
            },
        });

        // Count unique drill dates
        const drillDates = await this.prisma.attendance.findMany({
            where: { date: { gte: startDate, lte: endDate } },
            select: { date: true },
            distinct: ['date'],
        });

        const cadetReports = cadets.map(cadet => {
            const present = cadet.attendances.filter(a => a.status === 'PRESENT').length;
            const absent = cadet.attendances.filter(a => a.status === 'ABSENT').length;
            const late = cadet.attendances.filter(a => a.status === 'LATE').length;
            const total = cadet.attendances.length;

            return {
                id: cadet.id,
                name: `${cadet.firstName} ${cadet.lastName}`,
                regimentalNumber: cadet.regimentalNumber,
                present,
                absent,
                late,
                percentage: total > 0 ? Math.round((present / total) * 100) : 0,
            };
        });

        // Filter by minimum attendance if specified
        let filteredCadets = cadetReports;
        if (dto.minAttendance !== undefined) {
            filteredCadets = cadetReports.filter(c => c.percentage >= dto.minAttendance!);
        }

        // Sort by percentage descending
        filteredCadets.sort((a, b) => b.percentage - a.percentage);

        const avgAttendance = cadetReports.length > 0
            ? Math.round(cadetReports.reduce((sum, c) => sum + c.percentage, 0) / cadetReports.length)
            : 0;

        return {
            period: {
                start: startDate.toISOString(),
                end: endDate.toISOString(),
            },
            totalDrills: drillDates.length,
            avgAttendance,
            cadets: filteredCadets,
        };
    }

    /**
     * Generate camp report
     */
    async getCampReport(
        requesterId: string,
        dto: CampReportDto
    ): Promise<CampReport> {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true },
        });

        if (!requester) {
            throw new NotFoundException('Requester not found');
        }

        if (requester.role !== UserRole.ANO && requester.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can generate camp reports');
        }

        const where: any = {};
        if (dto.campId) where.id = dto.campId;
        if (dto.campType) where.type = dto.campType;
        if (dto.startDate || dto.endDate) {
            where.startDate = {};
            if (dto.startDate) where.startDate.gte = new Date(dto.startDate);
            if (dto.endDate) where.startDate.lte = new Date(dto.endDate);
        }

        const camps = await this.prisma.camp.findMany({
            where,
            include: {
                applications: true,
            },
            orderBy: { startDate: 'desc' },
        });

        const totalApplications = camps.reduce((sum, camp) => sum + camp.applications.length, 0);
        const approvedApplications = camps.reduce(
            (sum, camp) => sum + camp.applications.filter(a => a.status === 'APPROVED').length,
            0
        );

        return {
            totalCamps: camps.length,
            totalApplications,
            approvedApplications,
            camps: camps.map(camp => ({
                id: camp.id,
                name: camp.name,
                type: camp.type,
                dates: `${camp.startDate.toLocaleDateString()} - ${camp.endDate.toLocaleDateString()}`,
                applications: camp.applications.length,
                approved: camp.applications.filter(a => a.status === 'APPROVED').length,
                status: camp.status,
            })),
        };
    }

    /**
     * Export report data as CSV
     */
    async exportReport(
        requesterId: string,
        reportType: string,
        filters?: Record<string, any>
    ): Promise<string> {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true },
        });

        if (!requester) {
            throw new NotFoundException('Requester not found');
        }

        if (requester.role !== UserRole.ANO && requester.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can export reports');
        }

        let csvContent = '';

        switch (reportType) {
            case 'cadets': {
                const searchResult = await this.searchCadets(requesterId, { limit: 1000, ...filters });
                csvContent = this.generateCadetsCsv(searchResult.data);
                break;
            }
            case 'attendance': {
                const report = await this.getAttendanceReport(requesterId, filters || {});
                csvContent = this.generateAttendanceCsv(report);
                break;
            }
            case 'camps': {
                const report = await this.getCampReport(requesterId, filters || {});
                csvContent = this.generateCampsCsv(report);
                break;
            }
            default:
                throw new NotFoundException(`Unknown report type: ${reportType}`);
        }

        return csvContent;
    }

    private generateCadetsCsv(cadets: CadetSearchResult[]): string {
        const headers = [
            'Regimental Number',
            'First Name',
            'Last Name',
            'Email',
            'Phone',
            'Role',
            'Wing',
            'Rank',
            'Enrollment Year',
            'Verified',
            'Active',
            'Unit',
            'College',
            'Attendance %',
        ];

        const rows = cadets.map(c => [
            c.regimentalNumber,
            c.firstName,
            c.lastName,
            c.email,
            c.phone || '',
            c.role,
            c.wing || '',
            c.rank || '',
            c.enrollmentYear || '',
            c.isVerified ? 'Yes' : 'No',
            c.isActive ? 'Yes' : 'No',
            c.unit?.name || '',
            c.college?.name || '',
            c.attendancePercentage !== undefined ? `${c.attendancePercentage}%` : '',
        ]);

        return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    }

    private generateAttendanceCsv(report: AttendanceReport): string {
        const headers = ['Regimental Number', 'Name', 'Present', 'Absent', 'Late', 'Percentage'];
        const rows = report.cadets.map(c => [
            c.regimentalNumber,
            c.name,
            c.present,
            c.absent,
            c.late,
            `${c.percentage}%`,
        ]);

        const summary = [
            '',
            `Report Period: ${report.period.start} to ${report.period.end}`,
            `Total Drills: ${report.totalDrills}`,
            `Average Attendance: ${report.avgAttendance}%`,
            '',
        ];

        return [...summary, headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    }

    private generateCampsCsv(report: CampReport): string {
        const headers = ['Camp Name', 'Type', 'Dates', 'Applications', 'Approved', 'Status'];
        const rows = report.camps.map(c => [
            c.name,
            c.type,
            c.dates,
            c.applications,
            c.approved,
            c.status,
        ]);

        const summary = [
            `Total Camps: ${report.totalCamps}`,
            `Total Applications: ${report.totalApplications}`,
            `Approved Applications: ${report.approvedApplications}`,
            '',
        ];

        return [...summary, headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    }
}
