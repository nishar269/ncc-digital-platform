// Announcements & Notifications types

export enum NotificationPriority {
    LOW = 'LOW',
    MEDIUM = 'MEDIUM',
    HIGH = 'HIGH',
    URGENT = 'URGENT',
}

export const NotificationPriorityDisplayNames: Record<NotificationPriority, string> = {
    [NotificationPriority.LOW]: 'Low',
    [NotificationPriority.MEDIUM]: 'Medium',
    [NotificationPriority.HIGH]: 'High',
    [NotificationPriority.URGENT]: 'Urgent',
};

export const NotificationPriorityColors: Record<NotificationPriority, { bg: string; text: string }> = {
    [NotificationPriority.LOW]: { bg: 'rgba(107, 114, 128, 0.15)', text: '#6b7280' },
    [NotificationPriority.MEDIUM]: { bg: 'rgba(59, 130, 246, 0.15)', text: '#3b82f6' },
    [NotificationPriority.HIGH]: { bg: 'rgba(245, 158, 11, 0.15)', text: '#f59e0b' },
    [NotificationPriority.URGENT]: { bg: 'rgba(239, 68, 68, 0.15)', text: '#ef4444' },
};

// Announcement interface
export interface Announcement {
    id: string;
    title: string;
    content: string;
    priority: NotificationPriority;
    targetRoles: string[];
    publishedAt?: string;
    expiresAt?: string;
    isPublished: boolean;
    isPinned: boolean;
    createdBy: string;
    createdAt: string;
    updatedAt: string;
    creator?: {
        id: string;
        firstName: string;
        lastName: string;
    };
}

// Create Announcement Request
export interface CreateAnnouncementRequest {
    title: string;
    content: string;
    priority?: NotificationPriority;
    targetRoles?: string[];
    publishedAt?: string;
    expiresAt?: string;
    isPublished?: boolean;
    isPinned?: boolean;
}

// Update Announcement Request
export interface UpdateAnnouncementRequest {
    title?: string;
    content?: string;
    priority?: NotificationPriority;
    targetRoles?: string[];
    publishedAt?: string;
    expiresAt?: string;
    isPublished?: boolean;
    isPinned?: boolean;
}

// Notification interface
export interface Notification {
    id: string;
    userId: string;
    title: string;
    message: string;
    type: string;
    priority: NotificationPriority;
    isRead: boolean;
    readAt?: string;
    data?: any;
    createdAt: string;
}

// Calendar Event types
export const CalendarEventTypes = [
    { value: 'DRILL', label: 'Drill/Parade', color: '#8B4513' },
    { value: 'CAMP', label: 'Camp', color: '#16a34a' },
    { value: 'EXAM', label: 'Exam', color: '#dc2626' },
    { value: 'HOLIDAY', label: 'Holiday', color: '#7c3aed' },
    { value: 'PARADE', label: 'Special Parade', color: '#f59e0b' },
    { value: 'INSPECTION', label: 'Inspection', color: '#0891b2' },
    { value: 'TRAINING', label: 'Training', color: '#4f46e5' },
    { value: 'MEETING', label: 'Meeting', color: '#64748b' },
    { value: 'OTHER', label: 'Other', color: '#6b7280' },
];

export const getEventTypeInfo = (type: string) => {
    return CalendarEventTypes.find((t) => t.value === type) || { value: type, label: type, color: '#6b7280' };
};

// Calendar Event interface
export interface CalendarEvent {
    id: string;
    title: string;
    description?: string;
    eventType: string;
    startDate: string;
    endDate?: string;
    allDay: boolean;
    location?: string;
    createdBy: string;
    createdAt: string;
    updatedAt: string;
}

// Create Calendar Event Request
export interface CreateCalendarEventRequest {
    title: string;
    description?: string;
    eventType: string;
    startDate: string;
    endDate?: string;
    allDay?: boolean;
    location?: string;
}

// Update Calendar Event Request
export interface UpdateCalendarEventRequest {
    title?: string;
    description?: string;
    eventType?: string;
    startDate?: string;
    endDate?: string;
    allDay?: boolean;
    location?: string;
}

// Calendar Month View Response
export interface CalendarMonthView {
    year: number;
    month: number;
    events: Record<string, CalendarEvent[]>;
}
