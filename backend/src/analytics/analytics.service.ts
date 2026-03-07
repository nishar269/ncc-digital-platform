import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma';
import {
    AnalyticsQueryDto,
    AnalyticsTimeframe,
    DashboardStats,
    UserActivityStats,
    SystemHealthStats,
    ApiUsageStats,
} from './dto';
import { apiMetricsStore } from '../common/middleware';

// Re-export metrics store for use elsewhere
export { apiMetricsStore };

// Activity log storage
export interface ActivityLogEntry {
    id: string;
    userId: string;
    action: string;
    resource: string;
    details: string;
    ipAddress: string;
    userAgent: string;
    timestamp: Date;
}

const activityLogs: ActivityLogEntry[] = [];
const MAX_LOGS = 5000;

@Injectable()
export class AnalyticsService {
    private startTime: Date = new Date();

    constructor(private prisma: PrismaService) { }

    /**
     * Log user activity
     */
    logActivity(entry: Omit<ActivityLogEntry, 'id' | 'timestamp'>): void {
        const id = `log_${Date.now()}_${Math.random().toString(36).substring(7)}`;
        activityLogs.push({
            id,
            ...entry,
            timestamp: new Date(),
        });

        // Trim old logs
        if (activityLogs.length > MAX_LOGS) {
            activityLogs.splice(0, activityLogs.length - MAX_LOGS);
        }
    }

    /**
     * Get dashboard statistics
     */
    async getDashboardStats(dto: AnalyticsQueryDto): Promise<DashboardStats> {
        const { startDate, endDate } = this.getDateRange(dto.timeframe || AnalyticsTimeframe.MONTH);

        // User stats
        const totalUsers = await this.prisma.user.count();
        const activeUsers = await this.prisma.user.count({ where: { isActive: true } });
        const totalCadets = await this.prisma.user.count({
            where: { role: { in: ['SENIOR_CADET', 'JUNIOR_CADET'] } },
        });
        const verifiedCadets = await this.prisma.user.count({
            where: { role: { in: ['SENIOR_CADET', 'JUNIOR_CADET'] }, isVerified: true },
        });

        // New users
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

        const newUsersToday = await this.prisma.user.count({
            where: { createdAt: { gte: today } },
        });
        const newUsersThisWeek = await this.prisma.user.count({
            where: { createdAt: { gte: weekAgo } },
        });
        const newUsersThisMonth = await this.prisma.user.count({
            where: { createdAt: { gte: monthAgo } },
        });

        // Attendance stats
        const totalAttendanceRecords = await this.prisma.attendance.count({
            where: { date: { gte: startDate, lte: endDate } },
        });
        const presentCount = await this.prisma.attendance.count({
            where: { date: { gte: startDate, lte: endDate }, status: 'PRESENT' },
        });
        const avgAttendanceRate = totalAttendanceRecords > 0
            ? Math.round((presentCount / totalAttendanceRecords) * 100)
            : 0;

        // Document stats
        const totalDocuments = await this.prisma.document.count();
        const pendingDocuments = await this.prisma.document.count({
            where: { isVerified: false },
        });

        // Camp stats
        const totalCamps = await this.prisma.camp.count();
        const activeCamps = await this.prisma.camp.count({
            where: { status: { in: ['UPCOMING', 'ONGOING'] } },
        });
        const totalCampApplications = await this.prisma.campApplication.count();

        // Other stats
        const totalAnnouncements = await this.prisma.announcement.count();
        const totalAchievements = await this.prisma.achievement.count();

        // AI Bot stats (from in-memory metrics)
        const aiEndpointMetrics = apiMetricsStore.filter(m => m.endpoint.includes('/ai/'));
        const aiBotQueries = aiEndpointMetrics.length;
        const avgResponseTime = aiEndpointMetrics.length > 0
            ? Math.round(aiEndpointMetrics.reduce((sum, m) => sum + m.responseTime, 0) / aiEndpointMetrics.length)
            : 0;

        return {
            totalUsers,
            activeUsers,
            totalCadets,
            verifiedCadets,
            newUsersToday,
            newUsersThisWeek,
            newUsersThisMonth,
            totalAttendanceRecords,
            avgAttendanceRate,
            totalDocuments,
            pendingDocuments,
            totalCamps,
            activeCamps,
            totalCampApplications,
            totalAnnouncements,
            totalAchievements,
            aiBotQueries,
            avgResponseTime,
        };
    }

    /**
     * Get public statistics for landing page
     */
    async getPublicStats() {
        const [totalCadets, totalUnits, totalColleges, totalAchievements] = await Promise.all([
            this.prisma.user.count({
                where: { role: { in: ['SENIOR_CADET', 'JUNIOR_CADET'] } },
            }),
            this.prisma.unit.count(),
            this.prisma.college.count(),
            this.prisma.achievement.count(),
        ]);

        return {
            totalCadets: totalCadets || 1200,
            totalUnits: totalUnits || 12,
            totalColleges: totalColleges || 45,
            totalAchievements: totalAchievements || 250,
            platformUptime: '99.9%',
            accessStatus: '24/7',
        };
    }

    /**
     * Get user activity statistics
     */
    async getUserActivityStats(dto: AnalyticsQueryDto): Promise<UserActivityStats> {
        const { startDate, endDate } = this.getDateRange(dto.timeframe || AnalyticsTimeframe.MONTH);

        // Users by role
        const usersByRole = await this.prisma.user.groupBy({
            by: ['role'],
            _count: { id: true },
        });

        // Users by wing
        const usersByWing = await this.prisma.user.groupBy({
            by: ['wing'],
            where: { wing: { not: null } },
            _count: { id: true },
        });

        // Users by enrollment year
        const usersByYear = await this.prisma.user.groupBy({
            by: ['enrollmentYear'],
            where: { enrollmentYear: { not: null } },
            _count: { id: true },
        });

        // Daily active users (based on attendance for now)
        const dailyStats = await this.prisma.attendance.groupBy({
            by: ['date'],
            where: { date: { gte: startDate, lte: endDate } },
            _count: { userId: true },
        });

        return {
            dailyActiveUsers: dailyStats.slice(-30).map(s => ({
                date: s.date.toISOString().split('T')[0],
                count: s._count.userId,
            })),
            weeklyActiveUsers: [], // Would aggregate from daily data
            monthlyActiveUsers: [], // Would aggregate from daily data
            usersByRole: usersByRole.map(r => ({
                role: r.role,
                count: r._count.id,
            })),
            usersByWing: usersByWing.map(w => ({
                wing: w.wing || 'Unknown',
                count: w._count.id,
            })),
            usersByEnrollmentYear: usersByYear.map(y => ({
                year: y.enrollmentYear || 0,
                count: y._count.id,
            })),
        };
    }

    /**
     * Get system health statistics
     */
    async getSystemHealth(): Promise<SystemHealthStats> {
        const now = new Date();
        const uptimeMs = now.getTime() - this.startTime.getTime();
        const uptimeHours = Math.floor(uptimeMs / (1000 * 60 * 60));

        // Memory usage
        const memUsage = process.memoryUsage();
        const totalMemory = require('os').totalmem();
        const usedMemory = memUsage.heapUsed;

        // Check DB connection
        let dbStatus: 'healthy' | 'degraded' | 'down' = 'healthy';
        try {
            await this.prisma.$queryRaw`SELECT 1`;
        } catch {
            dbStatus = 'down';
        }

        // Calculate error rate from recent metrics
        const recentMetrics = apiMetricsStore.filter(
            m => m.timestamp > new Date(now.getTime() - 60 * 60 * 1000) // Last hour
        );
        const errorCount = recentMetrics.filter(m => m.statusCode >= 400).length;
        const errorRate = recentMetrics.length > 0
            ? Math.round((errorCount / recentMetrics.length) * 100 * 100) / 100
            : 0;

        // Avg response time
        const avgResponseTime = recentMetrics.length > 0
            ? Math.round(recentMetrics.reduce((sum, m) => sum + m.responseTime, 0) / recentMetrics.length)
            : 0;

        return {
            uptime: uptimeHours,
            memoryUsage: {
                used: Math.round(usedMemory / 1024 / 1024), // MB
                total: Math.round(totalMemory / 1024 / 1024), // MB
                percentage: Math.round((usedMemory / totalMemory) * 100),
            },
            cpuUsage: 0, // Would require additional monitoring
            dbConnectionStatus: dbStatus,
            lastBackup: null, // Would integrate with backup service
            errorRate,
            avgResponseTime,
        };
    }

    /**
     * Get API usage statistics
     */
    async getApiUsageStats(dto: AnalyticsQueryDto): Promise<ApiUsageStats> {
        const { startDate, endDate } = this.getDateRange(dto.timeframe || AnalyticsTimeframe.MONTH);

        const filteredMetrics = apiMetricsStore.filter(
            m => m.timestamp >= startDate && m.timestamp <= endDate
        );

        const totalRequests = filteredMetrics.length;
        const successfulRequests = filteredMetrics.filter(m => m.statusCode < 400).length;
        const failedRequests = totalRequests - successfulRequests;
        const avgResponseTime = totalRequests > 0
            ? Math.round(filteredMetrics.reduce((sum, m) => sum + m.responseTime, 0) / totalRequests)
            : 0;

        // Group by endpoint
        const endpointMap = new Map<string, { count: number; totalTime: number }>();
        filteredMetrics.forEach(m => {
            const key = `${m.method} ${m.endpoint}`;
            const current = endpointMap.get(key) || { count: 0, totalTime: 0 };
            endpointMap.set(key, {
                count: current.count + 1,
                totalTime: current.totalTime + m.responseTime,
            });
        });

        const requestsByEndpoint = Array.from(endpointMap.entries())
            .map(([endpoint, data]) => ({
                endpoint,
                count: data.count,
                avgTime: Math.round(data.totalTime / data.count),
            }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 20);

        // Group by hour
        const hourMap = new Map<number, number>();
        filteredMetrics.forEach(m => {
            const hour = m.timestamp.getHours();
            hourMap.set(hour, (hourMap.get(hour) || 0) + 1);
        });

        const requestsByHour = Array.from({ length: 24 }, (_, hour) => ({
            hour,
            count: hourMap.get(hour) || 0,
        }));

        // Group errors by type
        const errorMap = new Map<string, number>();
        filteredMetrics
            .filter(m => m.statusCode >= 400)
            .forEach(m => {
                const type = m.statusCode >= 500 ? 'Server Error' :
                    m.statusCode === 401 ? 'Unauthorized' :
                        m.statusCode === 403 ? 'Forbidden' :
                            m.statusCode === 404 ? 'Not Found' :
                                m.statusCode === 400 ? 'Bad Request' : 'Other';
                errorMap.set(type, (errorMap.get(type) || 0) + 1);
            });

        const errorsByType = Array.from(errorMap.entries())
            .map(([type, count]) => ({ type, count }))
            .sort((a, b) => b.count - a.count);

        return {
            totalRequests,
            successfulRequests,
            failedRequests,
            avgResponseTime,
            requestsByEndpoint,
            requestsByHour,
            errorsByType,
        };
    }

    /**
     * Get recent activity logs
     */
    async getActivityLogs(limit: number = 50): Promise<ActivityLogEntry[]> {
        return activityLogs.slice(-limit).reverse();
    }

    /**
     * Helper to get date range from timeframe
     */
    private getDateRange(timeframe: AnalyticsTimeframe): { startDate: Date; endDate: Date } {
        const now = new Date();
        const endDate = new Date(now);
        let startDate = new Date(now);

        switch (timeframe) {
            case AnalyticsTimeframe.TODAY:
                startDate.setHours(0, 0, 0, 0);
                break;
            case AnalyticsTimeframe.WEEK:
                startDate.setDate(startDate.getDate() - 7);
                break;
            case AnalyticsTimeframe.MONTH:
                startDate.setMonth(startDate.getMonth() - 1);
                break;
            case AnalyticsTimeframe.YEAR:
                startDate.setFullYear(startDate.getFullYear() - 1);
                break;
            case AnalyticsTimeframe.ALL:
                startDate = new Date(0);
                break;
        }

        return { startDate, endDate };
    }
}
