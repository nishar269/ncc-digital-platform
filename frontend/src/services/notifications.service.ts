import { apiClient } from './api.service';
import { Notification } from '../types';

const NOTIFICATIONS_ENDPOINT = '/notifications';

interface NotificationsResponse {
    data: Notification[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
        unreadCount: number;
    };
}

/**
 * Notifications Service
 */
export const notificationsService = {
    /**
     * Get notifications
     */
    async getNotifications(params?: {
        page?: number;
        limit?: number;
        isRead?: boolean;
        type?: string;
    }): Promise<NotificationsResponse> {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.isRead !== undefined) queryParams.append('isRead', params.isRead.toString());
        if (params?.type) queryParams.append('type', params.type);

        const query = queryParams.toString();
        return apiClient.get<NotificationsResponse>(
            `${NOTIFICATIONS_ENDPOINT}${query ? `?${query}` : ''}`
        );
    },

    /**
     * Get unread count
     */
    async getUnreadCount(): Promise<{ count: number }> {
        return apiClient.get<{ count: number }>(`${NOTIFICATIONS_ENDPOINT}/unread-count`);
    },

    /**
     * Mark notifications as read
     */
    async markAsRead(notificationIds?: string[], all?: boolean): Promise<{ message: string }> {
        return apiClient.put<{ message: string }>(`${NOTIFICATIONS_ENDPOINT}/read`, {
            notificationIds,
            all,
        });
    },

    /**
     * Mark single notification as read
     */
    async markSingleAsRead(id: string): Promise<{ message: string }> {
        return apiClient.put<{ message: string }>(`${NOTIFICATIONS_ENDPOINT}/${id}/read`, {});
    },

    /**
     * Delete a notification
     */
    async deleteNotification(id: string): Promise<{ message: string }> {
        return apiClient.delete<{ message: string }>(`${NOTIFICATIONS_ENDPOINT}/${id}`);
    },

    /**
     * Delete all read notifications
     */
    async deleteReadNotifications(): Promise<{ message: string }> {
        return apiClient.delete<{ message: string }>(`${NOTIFICATIONS_ENDPOINT}/read/all`);
    },
};

export default notificationsService;
