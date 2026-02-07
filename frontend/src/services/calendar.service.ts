import { apiClient } from './api.service';
import {
    CalendarEvent,
    CreateCalendarEventRequest,
    UpdateCalendarEventRequest,
    CalendarMonthView,
} from '../types';

const CALENDAR_ENDPOINT = '/calendar';

/**
 * Calendar Service
 */
export const calendarService = {
    /**
     * Create a new event
     */
    async createEvent(data: CreateCalendarEventRequest): Promise<CalendarEvent> {
        return apiClient.post<CalendarEvent>(CALENDAR_ENDPOINT, data);
    },

    /**
     * Get events
     */
    async getEvents(params?: {
        startDate?: string;
        endDate?: string;
        eventType?: string;
        month?: number;
        year?: number;
    }): Promise<CalendarEvent[]> {
        const queryParams = new URLSearchParams();
        if (params?.startDate) queryParams.append('startDate', params.startDate);
        if (params?.endDate) queryParams.append('endDate', params.endDate);
        if (params?.eventType) queryParams.append('eventType', params.eventType);
        if (params?.month) queryParams.append('month', params.month.toString());
        if (params?.year) queryParams.append('year', params.year.toString());

        const query = queryParams.toString();
        return apiClient.get<CalendarEvent[]>(
            `${CALENDAR_ENDPOINT}${query ? `?${query}` : ''}`
        );
    },

    /**
     * Get upcoming events
     */
    async getUpcomingEvents(limit: number = 10): Promise<CalendarEvent[]> {
        return apiClient.get<CalendarEvent[]>(`${CALENDAR_ENDPOINT}/upcoming?limit=${limit}`);
    },

    /**
     * Get events grouped by date for a month
     */
    async getMonthEvents(year: number, month: number): Promise<CalendarMonthView> {
        return apiClient.get<CalendarMonthView>(`${CALENDAR_ENDPOINT}/month/${year}/${month}`);
    },

    /**
     * Get a single event
     */
    async getEventById(id: string): Promise<CalendarEvent> {
        return apiClient.get<CalendarEvent>(`${CALENDAR_ENDPOINT}/${id}`);
    },

    /**
     * Update an event
     */
    async updateEvent(id: string, data: UpdateCalendarEventRequest): Promise<CalendarEvent> {
        return apiClient.put<CalendarEvent>(`${CALENDAR_ENDPOINT}/${id}`, data);
    },

    /**
     * Delete an event
     */
    async deleteEvent(id: string): Promise<{ message: string }> {
        return apiClient.delete<{ message: string }>(`${CALENDAR_ENDPOINT}/${id}`);
    },
};

export default calendarService;
