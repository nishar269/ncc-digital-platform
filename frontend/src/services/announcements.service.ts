import { apiClient } from './api.service';
import {
    Announcement,
    CreateAnnouncementRequest,
    UpdateAnnouncementRequest,
    NotificationPriority,
    PaginatedResponse,
} from '../types';

const ANNOUNCEMENTS_ENDPOINT = '/announcements';

/**
 * Announcements Service
 */
export const announcementsService = {
    /**
     * Create a new announcement
     */
    async createAnnouncement(data: CreateAnnouncementRequest): Promise<Announcement> {
        return apiClient.post<Announcement>(ANNOUNCEMENTS_ENDPOINT, data);
    },

    /**
     * Get announcements
     */
    async getAnnouncements(params?: {
        page?: number;
        limit?: number;
        priority?: NotificationPriority;
        isPublished?: boolean;
        isPinned?: boolean;
        search?: string;
    }): Promise<PaginatedResponse<Announcement>> {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.priority) queryParams.append('priority', params.priority);
        if (params?.isPublished !== undefined) queryParams.append('isPublished', params.isPublished.toString());
        if (params?.isPinned !== undefined) queryParams.append('isPinned', params.isPinned.toString());
        if (params?.search) queryParams.append('search', params.search);

        const query = queryParams.toString();
        return apiClient.get<PaginatedResponse<Announcement>>(
            `${ANNOUNCEMENTS_ENDPOINT}${query ? `?${query}` : ''}`
        );
    },

    /**
     * Get a single announcement
     */
    async getAnnouncementById(id: string): Promise<Announcement> {
        return apiClient.get<Announcement>(`${ANNOUNCEMENTS_ENDPOINT}/${id}`);
    },

    /**
     * Update an announcement
     */
    async updateAnnouncement(id: string, data: UpdateAnnouncementRequest): Promise<Announcement> {
        return apiClient.put<Announcement>(`${ANNOUNCEMENTS_ENDPOINT}/${id}`, data);
    },

    /**
     * Delete an announcement
     */
    async deleteAnnouncement(id: string): Promise<{ message: string }> {
        return apiClient.delete<{ message: string }>(`${ANNOUNCEMENTS_ENDPOINT}/${id}`);
    },

    /**
     * Toggle pin status
     */
    async togglePin(id: string): Promise<Announcement> {
        return apiClient.put<Announcement>(`${ANNOUNCEMENTS_ENDPOINT}/${id}/pin`, {});
    },

    /**
     * Toggle publish status
     */
    async togglePublish(id: string): Promise<Announcement> {
        return apiClient.put<Announcement>(`${ANNOUNCEMENTS_ENDPOINT}/${id}/publish`, {});
    },
};

export default announcementsService;
