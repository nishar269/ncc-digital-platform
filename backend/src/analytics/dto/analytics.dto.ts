import { IsOptional, IsDateString, IsString, IsEnum } from 'class-validator';

export enum AnalyticsTimeframe {
    TODAY = 'today',
    WEEK = 'week',
    MONTH = 'month',
    YEAR = 'year',
    ALL = 'all',
}

export class AnalyticsQueryDto {
    @IsOptional()
    @IsEnum(AnalyticsTimeframe)
    timeframe?: AnalyticsTimeframe = AnalyticsTimeframe.MONTH;

    @IsOptional()
    @IsDateString()
    startDate?: string;

    @IsOptional()
    @IsDateString()
    endDate?: string;
}

export class ActivityLogDto {
    @IsOptional()
    @IsString()
    userId?: string;

    @IsOptional()
    @IsString()
    action?: string;

    @IsOptional()
    @IsString()
    resource?: string;
}

// Response interfaces
export interface DashboardStats {
    totalUsers: number;
    activeUsers: number;
    totalCadets: number;
    verifiedCadets: number;

    newUsersToday: number;
    newUsersThisWeek: number;
    newUsersThisMonth: number;

    totalAttendanceRecords: number;
    avgAttendanceRate: number;

    totalDocuments: number;
    pendingDocuments: number;

    totalCamps: number;
    activeCamps: number;
    totalCampApplications: number;

    totalAnnouncements: number;
    totalAchievements: number;

    aiBotQueries: number;
    avgResponseTime: number;
}

export interface UserActivityStats {
    dailyActiveUsers: { date: string; count: number }[];
    weeklyActiveUsers: { week: string; count: number }[];
    monthlyActiveUsers: { month: string; count: number }[];

    usersByRole: { role: string; count: number }[];
    usersByWing: { wing: string; count: number }[];
    usersByEnrollmentYear: { year: number; count: number }[];
}

export interface SystemHealthStats {
    uptime: number;
    memoryUsage: { used: number; total: number; percentage: number };
    cpuUsage: number;
    dbConnectionStatus: 'healthy' | 'degraded' | 'down';
    lastBackup: string | null;
    errorRate: number;
    avgResponseTime: number;
}

export interface ActivityLog {
    id: string;
    userId: string;
    userName: string;
    action: string;
    resource: string;
    details: string;
    ipAddress: string;
    userAgent: string;
    timestamp: Date;
}

export interface ApiUsageStats {
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    avgResponseTime: number;

    requestsByEndpoint: { endpoint: string; count: number; avgTime: number }[];
    requestsByHour: { hour: number; count: number }[];
    errorsByType: { type: string; count: number }[];
}
