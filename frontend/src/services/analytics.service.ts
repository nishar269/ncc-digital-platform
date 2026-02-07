import { apiClient } from './api.service';
import {
    DashboardStats,
    UserActivityStats,
    SystemHealthStats,
    ApiUsageStats,
    AnalyticsQueryParams,
} from '../types';

class AnalyticsService {
    private basePath = '/analytics';

    private buildQueryString(params?: AnalyticsQueryParams): string {
        if (!params) return '';
        const queryParams = new URLSearchParams();
        if (params.timeframe) queryParams.append('timeframe', params.timeframe);
        if (params.startDate) queryParams.append('startDate', params.startDate);
        if (params.endDate) queryParams.append('endDate', params.endDate);
        const qs = queryParams.toString();
        return qs ? `?${qs}` : '';
    }

    /**
     * Get dashboard statistics
     */
    async getDashboardStats(params?: AnalyticsQueryParams): Promise<DashboardStats> {
        return apiClient.get<DashboardStats>(`${this.basePath}/dashboard${this.buildQueryString(params)}`);
    }

    /**
     * Get user activity statistics
     */
    async getUserActivityStats(params?: AnalyticsQueryParams): Promise<UserActivityStats> {
        return apiClient.get<UserActivityStats>(`${this.basePath}/users${this.buildQueryString(params)}`);
    }

    /**
     * Get system health status
     */
    async getSystemHealth(): Promise<SystemHealthStats> {
        return apiClient.get<SystemHealthStats>(`${this.basePath}/system-health`);
    }

    /**
     * Get API usage statistics
     */
    async getApiUsageStats(params?: AnalyticsQueryParams): Promise<ApiUsageStats> {
        return apiClient.get<ApiUsageStats>(`${this.basePath}/api-usage${this.buildQueryString(params)}`);
    }
}

export const analyticsService = new AnalyticsService();
export default analyticsService;
