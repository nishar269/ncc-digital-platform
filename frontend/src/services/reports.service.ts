import { apiClient } from './api.service';
import { API_BASE_URL } from '../config/api.config';
import {
    SearchCadetsParams,
    SearchCadetsResponse,
    ComplianceSummary,
    AttendanceReportParams,
    AttendanceReport,
    CampReportParams,
    CampReport,
} from '../types';

class ReportsService {
    private basePath = '/reports';

    /**
     * Search cadets with advanced filters
     */
    async searchCadets(params: SearchCadetsParams): Promise<SearchCadetsResponse> {
        const queryParams = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                queryParams.append(key, String(value));
            }
        });
        return apiClient.get<SearchCadetsResponse>(`${this.basePath}/search/cadets?${queryParams.toString()}`);
    }

    /**
     * Get compliance summary dashboard
     */
    async getComplianceSummary(): Promise<ComplianceSummary> {
        return apiClient.get<ComplianceSummary>(`${this.basePath}/compliance`);
    }

    /**
     * Get attendance report
     */
    async getAttendanceReport(params: AttendanceReportParams): Promise<AttendanceReport> {
        const queryParams = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                queryParams.append(key, String(value));
            }
        });
        return apiClient.get<AttendanceReport>(`${this.basePath}/attendance?${queryParams.toString()}`);
    }

    /**
     * Get camp report
     */
    async getCampReport(params: CampReportParams): Promise<CampReport> {
        const queryParams = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                queryParams.append(key, String(value));
            }
        });
        return apiClient.get<CampReport>(`${this.basePath}/camps?${queryParams.toString()}`);
    }

    /**
     * Export cadets to CSV
     */
    async exportCadets(params: SearchCadetsParams): Promise<Blob> {
        const queryParams = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                queryParams.append(key, String(value));
            }
        });
        return apiClient.download(`${this.basePath}/export/cadets?${queryParams.toString()}`);
    }

    /**
     * Export attendance to CSV
     */
    async exportAttendance(params: AttendanceReportParams): Promise<Blob> {
        const queryParams = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                queryParams.append(key, String(value));
            }
        });
        return apiClient.download(`${this.basePath}/export/attendance?${queryParams.toString()}`);
    }

    /**
     * Export camps to CSV
     */
    async exportCamps(params: CampReportParams): Promise<Blob> {
        const queryParams = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                queryParams.append(key, String(value));
            }
        });
        return apiClient.download(`${this.basePath}/export/camps?${queryParams.toString()}`);
    }
}

export const reportsService = new ReportsService();
export default reportsService;
