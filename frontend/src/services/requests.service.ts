import { apiClient } from './api.service';
import {
    Request,
    RequestType,
    RequestStatus,
    CreateRequestData,
    ProcessRequestData,
    RequestStats,
    PaginatedResponse,
} from '../types';

const REQUESTS_ENDPOINT = '/requests';

interface RequestsPaginatedResponse {
    data: Request[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
        pendingCount?: number;
    };
}

/**
 * Requests Service
 */
export const requestsService = {
    /**
     * Create a new request
     */
    async createRequest(data: CreateRequestData): Promise<Request> {
        return apiClient.post<Request>(REQUESTS_ENDPOINT, data);
    },

    /**
     * Get my requests
     */
    async getMyRequests(params?: {
        page?: number;
        limit?: number;
        type?: RequestType;
        status?: RequestStatus;
    }): Promise<PaginatedResponse<Request>> {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.type) queryParams.append('type', params.type);
        if (params?.status) queryParams.append('status', params.status);

        const query = queryParams.toString();
        return apiClient.get<PaginatedResponse<Request>>(
            `${REQUESTS_ENDPOINT}/my${query ? `?${query}` : ''}`
        );
    },

    /**
     * Get all requests (ANO/Admin)
     */
    async getAllRequests(params?: {
        page?: number;
        limit?: number;
        type?: RequestType;
        status?: RequestStatus;
        userId?: string;
        startDate?: string;
        endDate?: string;
    }): Promise<RequestsPaginatedResponse> {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.type) queryParams.append('type', params.type);
        if (params?.status) queryParams.append('status', params.status);
        if (params?.userId) queryParams.append('userId', params.userId);
        if (params?.startDate) queryParams.append('startDate', params.startDate);
        if (params?.endDate) queryParams.append('endDate', params.endDate);

        const query = queryParams.toString();
        return apiClient.get<RequestsPaginatedResponse>(
            `${REQUESTS_ENDPOINT}${query ? `?${query}` : ''}`
        );
    },

    /**
     * Get request statistics (ANO/Admin)
     */
    async getRequestStats(): Promise<RequestStats> {
        return apiClient.get<RequestStats>(`${REQUESTS_ENDPOINT}/stats`);
    },

    /**
     * Get request by ID
     */
    async getRequestById(id: string): Promise<Request> {
        return apiClient.get<Request>(`${REQUESTS_ENDPOINT}/${id}`);
    },

    /**
     * Update own request
     */
    async updateRequest(id: string, data: { title?: string; description?: string; data?: any }): Promise<Request> {
        return apiClient.put<Request>(`${REQUESTS_ENDPOINT}/${id}`, data);
    },

    /**
     * Cancel own request
     */
    async cancelRequest(id: string): Promise<Request> {
        return apiClient.put<Request>(`${REQUESTS_ENDPOINT}/${id}/cancel`, {});
    },

    /**
     * Process request (ANO/Admin)
     */
    async processRequest(id: string, data: ProcessRequestData): Promise<Request> {
        return apiClient.put<Request>(`${REQUESTS_ENDPOINT}/${id}/process`, data);
    },
};

export default requestsService;
