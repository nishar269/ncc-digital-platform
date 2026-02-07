// Request types

export enum RequestType {
    LEAVE = 'LEAVE',
    ATTENDANCE_CORRECTION = 'ATTENDANCE_CORRECTION',
    DOCUMENT_VERIFICATION = 'DOCUMENT_VERIFICATION',
    GENERAL = 'GENERAL',
}

export enum RequestStatus {
    PENDING = 'PENDING',
    APPROVED = 'APPROVED',
    REJECTED = 'REJECTED',
    CANCELLED = 'CANCELLED',
}

export const RequestTypeDisplayNames: Record<RequestType, string> = {
    [RequestType.LEAVE]: 'Leave Request',
    [RequestType.ATTENDANCE_CORRECTION]: 'Attendance Correction',
    [RequestType.DOCUMENT_VERIFICATION]: 'Document Verification',
    [RequestType.GENERAL]: 'General Request',
};

export const RequestStatusDisplayNames: Record<RequestStatus, string> = {
    [RequestStatus.PENDING]: 'Pending',
    [RequestStatus.APPROVED]: 'Approved',
    [RequestStatus.REJECTED]: 'Rejected',
    [RequestStatus.CANCELLED]: 'Cancelled',
};

export const RequestStatusColors: Record<RequestStatus, { bg: string; text: string }> = {
    [RequestStatus.PENDING]: { bg: 'rgba(245, 158, 11, 0.15)', text: '#f59e0b' },
    [RequestStatus.APPROVED]: { bg: 'rgba(16, 185, 129, 0.15)', text: '#10b981' },
    [RequestStatus.REJECTED]: { bg: 'rgba(239, 68, 68, 0.15)', text: '#ef4444' },
    [RequestStatus.CANCELLED]: { bg: 'rgba(107, 114, 128, 0.15)', text: '#6b7280' },
};

// Request Data types
export interface LeaveRequestData {
    startDate: string;
    endDate: string;
    leaveType?: string;
}

export interface AttendanceCorrectionData {
    attendanceDate: string;
    currentStatus?: string;
    requestedStatus: string;
    attendanceId?: string;
}

export interface DocumentVerificationData {
    documentId: string;
    documentType?: string;
}

// Request interface
export interface Request {
    id: string;
    type: RequestType;
    userId: string;
    title: string;
    description: string;
    data?: LeaveRequestData | AttendanceCorrectionData | DocumentVerificationData | any;
    status: RequestStatus;
    reviewedBy?: string;
    reviewedAt?: string;
    reviewRemarks?: string;
    createdAt: string;
    updatedAt: string;
    user?: {
        id: string;
        firstName: string;
        lastName: string;
        regimentalNumber: string;
        wing?: string;
        rank?: string;
        profileImage?: string;
    };
    reviewer?: {
        id: string;
        firstName: string;
        lastName: string;
    };
}

// Create Request
export interface CreateRequestData {
    type: RequestType;
    title: string;
    description: string;
    data?: LeaveRequestData | AttendanceCorrectionData | DocumentVerificationData | any;
}

// Process Request
export interface ProcessRequestData {
    status: RequestStatus;
    reviewRemarks?: string;
}

// Request Stats
export interface RequestStats {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    byType: { type: RequestType; count: number }[];
}
