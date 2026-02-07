import { apiClient } from './api.service';
import {
    AttendanceRecord,
    AttendanceType,
    AttendanceMarkingData,
    AttendanceStats,
    MarkAttendanceRequest,
    BulkMarkAttendanceRequest,
    BulkAttendanceResult,
    OfflineSyncRequest,
    OfflineSyncResult,
    UnitAttendanceReport,
    PaginatedResponse,
} from '../types';

const ATTENDANCE_ENDPOINT = '/attendance';

/**
 * Attendance Service - handles all attendance-related API calls
 */
export const attendanceService = {
    /**
     * Mark single attendance record
     */
    async markAttendance(data: MarkAttendanceRequest): Promise<AttendanceRecord> {
        return apiClient.post<AttendanceRecord>(ATTENDANCE_ENDPOINT, data);
    },

    /**
     * Bulk mark attendance
     */
    async bulkMarkAttendance(data: BulkMarkAttendanceRequest): Promise<BulkAttendanceResult> {
        return apiClient.post<BulkAttendanceResult>(`${ATTENDANCE_ENDPOINT}/bulk`, data);
    },

    /**
     * Sync offline attendance records
     */
    async syncOfflineAttendance(data: OfflineSyncRequest): Promise<OfflineSyncResult> {
        return apiClient.post<OfflineSyncResult>(`${ATTENDANCE_ENDPOINT}/sync`, data);
    },

    /**
     * Get my attendance history
     */
    async getMyAttendance(params?: {
        page?: number;
        limit?: number;
        type?: AttendanceType;
        startDate?: string;
        endDate?: string;
    }): Promise<PaginatedResponse<AttendanceRecord>> {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.type) queryParams.append('type', params.type);
        if (params?.startDate) queryParams.append('startDate', params.startDate);
        if (params?.endDate) queryParams.append('endDate', params.endDate);

        const query = queryParams.toString();
        return apiClient.get<PaginatedResponse<AttendanceRecord>>(
            `${ATTENDANCE_ENDPOINT}/me${query ? `?${query}` : ''}`
        );
    },

    /**
     * Get my attendance statistics
     */
    async getMyStats(year?: number): Promise<AttendanceStats> {
        const query = year ? `?year=${year}` : '';
        return apiClient.get<AttendanceStats>(`${ATTENDANCE_ENDPOINT}/me/stats${query}`);
    },

    /**
     * Get attendance for marking page (date-specific)
     */
    async getAttendanceForDate(
        date: string,
        type: AttendanceType = AttendanceType.MORNING
    ): Promise<AttendanceMarkingData> {
        return apiClient.get<AttendanceMarkingData>(
            `${ATTENDANCE_ENDPOINT}/date/${date}?type=${type}`
        );
    },

    /**
     * Get unit attendance report (ANO/Admin)
     */
    async getUnitReport(startDate: string, endDate: string): Promise<UnitAttendanceReport> {
        return apiClient.get<UnitAttendanceReport>(
            `${ATTENDANCE_ENDPOINT}/report?startDate=${startDate}&endDate=${endDate}`
        );
    },

    /**
     * Get user's attendance stats (ANO/Admin)
     */
    async getUserStats(userId: string, year?: number): Promise<AttendanceStats> {
        const query = year ? `?year=${year}` : '';
        return apiClient.get<AttendanceStats>(
            `${ATTENDANCE_ENDPOINT}/user/${userId}/stats${query}`
        );
    },

    /**
     * Update attendance record
     */
    async updateAttendance(
        attendanceId: string,
        data: { status?: string; remarks?: string }
    ): Promise<AttendanceRecord> {
        return apiClient.put<AttendanceRecord>(
            `${ATTENDANCE_ENDPOINT}/${attendanceId}`,
            data
        );
    },

    /**
     * Delete attendance record (Admin only)
     */
    async deleteAttendance(attendanceId: string): Promise<{ message: string }> {
        return apiClient.delete<{ message: string }>(
            `${ATTENDANCE_ENDPOINT}/${attendanceId}`
        );
    },
};

export default attendanceService;
