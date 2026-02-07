// Camp types - matching backend schema

export enum CampStatus {
    UPCOMING = 'UPCOMING',
    ONGOING = 'ONGOING',
    COMPLETED = 'COMPLETED',
    CANCELLED = 'CANCELLED',
}

export enum ApplicationStatus {
    PENDING = 'PENDING',
    APPROVED = 'APPROVED',
    REJECTED = 'REJECTED',
    WAITLISTED = 'WAITLISTED',
}

// Display names
export const CampStatusDisplayNames: Record<CampStatus, string> = {
    [CampStatus.UPCOMING]: 'Upcoming',
    [CampStatus.ONGOING]: 'Ongoing',
    [CampStatus.COMPLETED]: 'Completed',
    [CampStatus.CANCELLED]: 'Cancelled',
};

export const ApplicationStatusDisplayNames: Record<ApplicationStatus, string> = {
    [ApplicationStatus.PENDING]: 'Pending',
    [ApplicationStatus.APPROVED]: 'Approved',
    [ApplicationStatus.REJECTED]: 'Rejected',
    [ApplicationStatus.WAITLISTED]: 'Waitlisted',
};

// Status colors for UI - Vibrant Cyan/Teal Theme
export const CampStatusColors: Record<CampStatus, { bg: string; text: string }> = {
    [CampStatus.UPCOMING]: { bg: 'rgba(34, 211, 238, 0.2)', text: '#22d3ee' },
    [CampStatus.ONGOING]: { bg: 'rgba(52, 211, 153, 0.2)', text: '#34d399' },
    [CampStatus.COMPLETED]: { bg: 'rgba(129, 140, 248, 0.2)', text: '#a5b4fc' },
    [CampStatus.CANCELLED]: { bg: 'rgba(251, 113, 133, 0.2)', text: '#fb7185' },
};

export const ApplicationStatusColors: Record<ApplicationStatus, { bg: string; text: string }> = {
    [ApplicationStatus.PENDING]: { bg: 'rgba(251, 191, 36, 0.2)', text: '#fcd34d' },
    [ApplicationStatus.APPROVED]: { bg: 'rgba(52, 211, 153, 0.2)', text: '#34d399' },
    [ApplicationStatus.REJECTED]: { bg: 'rgba(251, 113, 133, 0.2)', text: '#fb7185' },
    [ApplicationStatus.WAITLISTED]: { bg: 'rgba(167, 139, 250, 0.2)', text: '#a78bfa' },
};

// Common camp types
export const CampTypes = [
    { value: 'ATC', label: 'Annual Training Camp' },
    { value: 'CATC', label: 'Combined Annual Training Camp' },
    { value: 'NIC', label: 'National Integration Camp' },
    { value: 'TSC', label: 'Trekking & Special Camp' },
    { value: 'RDC', label: 'Republic Day Camp' },
    { value: 'VSC', label: 'Vayu Sainik Camp' },
    { value: 'NSC', label: 'Nau Sainik Camp' },
    { value: 'EBSB', label: 'Ek Bharat Shreshtha Bharat' },
    { value: 'OTHER', label: 'Other' },
];

// Eligibility rules interface
export interface EligibilityRules {
    minAttendancePerc?: number;
    eligibleWings?: string[];
    eligibleRoles?: string[];
    kitRequirements?: string[];
}

// Camp interface
export interface Camp {
    id: string;
    name: string;
    type: string;
    description?: string;
    location?: string;
    startDate: string;
    endDate: string;
    registrationStart?: string;
    registrationEnd?: string;
    maxParticipants?: number;
    eligibilityRules?: EligibilityRules;
    status: CampStatus;
    createdBy: string;
    unitId?: string;
    createdAt: string;
    updatedAt: string;
    applicationCount?: number;
    approvedCount?: number;
    slotsRemaining?: number | null;
    unit?: {
        id: string;
        name: string;
        code: string;
    };
}

// Camp Application interface
export interface CampApplication {
    id: string;
    campId: string;
    userId: string;
    status: ApplicationStatus;
    appliedAt: string;
    reviewedAt?: string;
    reviewedBy?: string;
    remarks?: string;
    attendancePerc?: number;
    isEligible: boolean;
    camp?: Camp;
    user?: {
        id: string;
        firstName: string;
        lastName: string;
        regimentalNumber: string;
        wing?: string;
        rank?: string;
        profileImage?: string;
    };
}

// Create Camp Request
export interface CreateCampRequest {
    name: string;
    type: string;
    description?: string;
    location?: string;
    startDate: string;
    endDate: string;
    registrationStart?: string;
    registrationEnd?: string;
    maxParticipants?: number;
    eligibilityRules?: EligibilityRules;
    unitId?: string;
}

// Update Camp Request
export interface UpdateCampRequest {
    name?: string;
    type?: string;
    description?: string;
    location?: string;
    startDate?: string;
    endDate?: string;
    registrationStart?: string;
    registrationEnd?: string;
    maxParticipants?: number;
    eligibilityRules?: EligibilityRules;
    status?: CampStatus;
}

// Apply for Camp Request
export interface ApplyForCampRequest {
    remarks?: string;
}

// Process Application Request
export interface ProcessApplicationRequest {
    status: ApplicationStatus;
    remarks?: string;
}

// Camp Statistics
export interface CampStats {
    totalApplications: number;
    approvedCount: number;
    pendingCount: number;
    rejectedCount: number;
    waitlistedCount: number;
    slotsRemaining: number | null;
}
