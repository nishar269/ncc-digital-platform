// Analytics types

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

export interface ApiUsageStats {
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    avgResponseTime: number;

    requestsByEndpoint: { endpoint: string; count: number; avgTime: number }[];
    requestsByHour: { hour: number; count: number }[];
    errorsByType: { type: string; count: number }[];
}

export type AnalyticsTimeframe = 'today' | 'week' | 'month' | 'year' | 'all';

export interface AnalyticsQueryParams {
    timeframe?: AnalyticsTimeframe;
    startDate?: string;
    endDate?: string;
}
