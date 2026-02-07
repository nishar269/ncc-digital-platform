import { apiClient } from './api.service';
import {
    Camp,
    CampStatus,
    CampApplication,
    ApplicationStatus,
    CreateCampRequest,
    UpdateCampRequest,
    ApplyForCampRequest,
    ProcessApplicationRequest,
    CampStats,
    PaginatedResponse,
} from '../types';

const CAMPS_ENDPOINT = '/camps';

/**
 * Camps Service - handles all camp-related API calls
 */
export const campsService = {
    /**
     * Create a new camp (ANO/Admin)
     */
    async createCamp(data: CreateCampRequest): Promise<Camp> {
        return apiClient.post<Camp>(CAMPS_ENDPOINT, data);
    },

    /**
     * Get all camps
     */
    async getCamps(params?: {
        page?: number;
        limit?: number;
        type?: string;
        status?: CampStatus;
        startDate?: string;
        endDate?: string;
        search?: string;
    }): Promise<PaginatedResponse<Camp>> {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.type) queryParams.append('type', params.type);
        if (params?.status) queryParams.append('status', params.status);
        if (params?.startDate) queryParams.append('startDate', params.startDate);
        if (params?.endDate) queryParams.append('endDate', params.endDate);
        if (params?.search) queryParams.append('search', params.search);

        const query = queryParams.toString();
        return apiClient.get<PaginatedResponse<Camp>>(
            `${CAMPS_ENDPOINT}${query ? `?${query}` : ''}`
        );
    },

    /**
     * Get a single camp
     */
    async getCampById(campId: string): Promise<Camp> {
        return apiClient.get<Camp>(`${CAMPS_ENDPOINT}/${campId}`);
    },

    /**
     * Update a camp (ANO/Admin)
     */
    async updateCamp(campId: string, data: UpdateCampRequest): Promise<Camp> {
        return apiClient.put<Camp>(`${CAMPS_ENDPOINT}/${campId}`, data);
    },

    /**
     * Cancel a camp (Admin)
     */
    async cancelCamp(campId: string): Promise<{ message: string }> {
        return apiClient.delete<{ message: string }>(`${CAMPS_ENDPOINT}/${campId}`);
    },

    /**
     * Apply for a camp
     */
    async applyForCamp(campId: string, data?: ApplyForCampRequest): Promise<CampApplication> {
        return apiClient.post<CampApplication>(`${CAMPS_ENDPOINT}/${campId}/apply`, data || {});
    },

    /**
     * Get my applications
     */
    async getMyApplications(params?: {
        page?: number;
        limit?: number;
        status?: ApplicationStatus;
    }): Promise<PaginatedResponse<CampApplication>> {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.status) queryParams.append('status', params.status);

        const query = queryParams.toString();
        return apiClient.get<PaginatedResponse<CampApplication>>(
            `${CAMPS_ENDPOINT}/my-applications${query ? `?${query}` : ''}`
        );
    },

    /**
     * Withdraw application
     */
    async withdrawApplication(applicationId: string): Promise<{ message: string }> {
        return apiClient.delete<{ message: string }>(
            `${CAMPS_ENDPOINT}/applications/${applicationId}`
        );
    },

    /**
     * Get camp applications (ANO/Admin)
     */
    async getCampApplications(
        campId: string,
        params?: {
            page?: number;
            limit?: number;
            status?: ApplicationStatus;
        }
    ): Promise<PaginatedResponse<CampApplication>> {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.status) queryParams.append('status', params.status);

        const query = queryParams.toString();
        return apiClient.get<PaginatedResponse<CampApplication>>(
            `${CAMPS_ENDPOINT}/${campId}/applications${query ? `?${query}` : ''}`
        );
    },

    /**
     * Process application (ANO/Admin)
     */
    async processApplication(
        applicationId: string,
        data: ProcessApplicationRequest
    ): Promise<CampApplication> {
        return apiClient.put<CampApplication>(
            `${CAMPS_ENDPOINT}/applications/${applicationId}/process`,
            data
        );
    },

    /**
     * Get camp statistics (ANO/Admin)
     */
    async getCampStats(campId: string): Promise<CampStats> {
        return apiClient.get<CampStats>(`${CAMPS_ENDPOINT}/${campId}/stats`);
    },
};

export default campsService;
