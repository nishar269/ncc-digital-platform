// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:3000/api';
export const API_TIMEOUT = 30000; // 30 seconds

// API Endpoints
export const API_ENDPOINTS = {
    // Auth
    AUTH: {
        LOGIN: '/auth/login',
        REGISTER: '/auth/register',
        LOGOUT: '/auth/logout',
        REFRESH: '/auth/refresh',
        VERIFY_OTP: '/auth/verify-otp',
        RESEND_OTP: '/auth/resend-otp',
        FORGOT_PASSWORD: '/auth/forgot-password',
        RESET_PASSWORD: '/auth/reset-password',
        ME: '/auth/me',
    },

    // Cadets
    CADETS: {
        BASE: '/cadets',
        BY_ID: (id: string) => `/cadets/${id}`,
        PROFILE: '/cadets/profile',
        DOCUMENTS: (id: string) => `/cadets/${id}/documents`,
    },

    // Attendance
    ATTENDANCE: {
        BASE: '/attendance',
        MARK: '/attendance/mark',
        BY_CADET: (id: string) => `/attendance/cadet/${id}`,
        STATISTICS: '/attendance/statistics',
        REPORT: '/attendance/report',
    },

    // Camps
    CAMPS: {
        BASE: '/camps',
        BY_ID: (id: string) => `/camps/${id}`,
        APPLY: (id: string) => `/camps/${id}/apply`,
        APPLICATIONS: (id: string) => `/camps/${id}/applications`,
    },

    // Announcements
    ANNOUNCEMENTS: {
        BASE: '/announcements',
        BY_ID: (id: string) => `/announcements/${id}`,
    },

    // Notifications
    NOTIFICATIONS: {
        BASE: '/notifications',
        MARK_READ: (id: string) => `/notifications/${id}/read`,
        MARK_ALL_READ: '/notifications/read-all',
    },

    // Requests
    REQUESTS: {
        BASE: '/requests',
        BY_ID: (id: string) => `/requests/${id}`,
        APPROVE: (id: string) => `/requests/${id}/approve`,
        REJECT: (id: string) => `/requests/${id}/reject`,
    },

    // Calendar
    CALENDAR: {
        EVENTS: '/calendar/events',
        BY_ID: (id: string) => `/calendar/events/${id}`,
    },

    // AI Bot
    AI_BOT: {
        CHAT: '/ai/chat',
        HISTORY: '/ai/history',
    },

    // Admin
    ADMIN: {
        USERS: '/admin/users',
        UNITS: '/admin/units',
        COLLEGES: '/admin/colleges',
        SETTINGS: '/admin/settings',
        ANALYTICS: '/admin/analytics',
    },
} as const;
