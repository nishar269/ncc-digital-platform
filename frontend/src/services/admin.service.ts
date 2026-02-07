import { apiClient } from './api.service';
import { UserRole, PaginatedResponse } from '../types';

const ADMIN_ENDPOINT = '/admin';

// User for admin views
export interface AdminUser {
    id: string;
    regimentalNumber: string;
    firstName: string;
    lastName: string;
    email: string;
    role: UserRole;
    wing?: string;
    rank?: string;
    profileImage?: string;
    enrollmentYear?: number;
    createdAt: string;
    archivedAt?: string;
    unit?: { id: string; name: string; code: string };
    college?: { id: string; name: string };
}

export interface DashboardStats {
    totalUsers: number;
    totalCadets: number;
    totalANOs: number;
    activeUsers: number;
    inactiveUsers: number;
    byWing: { wing: string; count: number }[];
    pendingRequests: number;
    upcomingCamps: number;
}

export interface UnitInfo {
    id: string;
    code: string;
    name: string;
    battalion: string;
    location?: string;
    _count: { users: number };
}

export interface CollegeInfo {
    id: string;
    code: string;
    name: string;
    address?: string;
    _count: { users: number };
}

/**
 * Admin Service
 */
export const adminService = {
    /**
     * Get users
     */
    async getUsers(params?: {
        page?: number;
        limit?: number;
        search?: string;
        role?: UserRole;
        wing?: string;
        unitId?: string;
        collegeId?: string;
        isActive?: boolean;
    }): Promise<PaginatedResponse<AdminUser>> {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.search) queryParams.append('search', params.search);
        if (params?.role) queryParams.append('role', params.role);
        if (params?.wing) queryParams.append('wing', params.wing);
        if (params?.unitId) queryParams.append('unitId', params.unitId);
        if (params?.collegeId) queryParams.append('collegeId', params.collegeId);
        if (params?.isActive !== undefined) queryParams.append('isActive', params.isActive.toString());

        const query = queryParams.toString();
        return apiClient.get<PaginatedResponse<AdminUser>>(
            `${ADMIN_ENDPOINT}/users${query ? `?${query}` : ''}`
        );
    },

    /**
     * Get user by ID
     */
    async getUserById(id: string): Promise<AdminUser & { cadetProfile?: any; _count?: any }> {
        return apiClient.get<AdminUser>(`${ADMIN_ENDPOINT}/users/${id}`);
    },

    /**
     * Update user
     */
    async updateUser(id: string, data: {
        firstName?: string;
        lastName?: string;
        email?: string;
        role?: UserRole;
        wing?: string;
        rank?: string;
        unitId?: string;
        collegeId?: string;
    }): Promise<AdminUser> {
        return apiClient.put<AdminUser>(`${ADMIN_ENDPOINT}/users/${id}`, data);
    },

    /**
     * Update user role
     */
    async updateUserRole(id: string, role: UserRole): Promise<AdminUser> {
        return apiClient.put<AdminUser>(`${ADMIN_ENDPOINT}/users/${id}/role`, { role });
    },

    /**
     * Update user status
     */
    async updateUserStatus(id: string, isActive: boolean, reason?: string): Promise<AdminUser> {
        return apiClient.put<AdminUser>(`${ADMIN_ENDPOINT}/users/${id}/status`, { isActive, reason });
    },

    /**
     * Bulk update users
     */
    async bulkUpdateUsers(data: {
        userIds: string[];
        role?: UserRole;
        isActive?: boolean;
        unitId?: string;
    }): Promise<{ updated: number }> {
        return apiClient.put<{ updated: number }>(`${ADMIN_ENDPOINT}/users/bulk`, data);
    },

    /**
     * Get dashboard statistics
     */
    async getDashboardStats(): Promise<DashboardStats> {
        return apiClient.get<DashboardStats>(`${ADMIN_ENDPOINT}/stats`);
    },

    /**
     * Get units list
     */
    async getUnits(): Promise<UnitInfo[]> {
        return apiClient.get<UnitInfo[]>(`${ADMIN_ENDPOINT}/units`);
    },

    /**
     * Get colleges list
     */
    async getColleges(): Promise<CollegeInfo[]> {
        return apiClient.get<CollegeInfo[]>(`${ADMIN_ENDPOINT}/colleges`);
    },
};

export default adminService;
