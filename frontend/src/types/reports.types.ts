// Reports types

export interface CadetSearchResult {
    id: string;
    regimentalNumber: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    role: string;
    wing?: string;
    rank?: string;
    enrollmentYear?: number;
    profileImage?: string;
    isVerified: boolean;
    isActive: boolean;
    attendancePercentage?: number;
    unit?: { id: string; name: string; code: string };
    college?: { id: string; name: string; code: string };
}

export interface SearchCadetsParams {
    query?: string;
    role?: string;
    wing?: string;
    unitId?: string;
    collegeId?: string;
    enrollmentYear?: number;
    minAttendance?: number;
    maxAttendance?: number;
    isVerified?: boolean;
    isActive?: boolean;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

export interface SearchCadetsResponse {
    data: CadetSearchResult[];
    total: number;
    page: number;
    limit: number;
}

export interface ComplianceSummary {
    totalCadets: number;
    verifiedCadets: number;
    activeCadets: number;

    cadetsAbove75: number;
    cadetsBetween50And75: number;
    cadetsBelow50: number;

    cadetsWithIdProof: number;
    cadetsWithMedicalDocs: number;
    cadetsWithAllDocs: number;

    cadetsWithEmergencyContact: number;
    cadetsWithBloodGroup: number;
    cadetsWithMedicalInfo: number;

    pendingDisciplinaryActions: number;

    byWing: {
        wing: string;
        count: number;
        avgAttendance: number;
    }[];

    byEnrollmentYear: {
        year: number;
        count: number;
    }[];
}

export interface AttendanceReportParams {
    startDate?: string;
    endDate?: string;
    unitId?: string;
    collegeId?: string;
    wing?: string;
    minAttendance?: number;
}

export interface AttendanceReport {
    period: { start: string; end: string };
    totalDrills: number;
    avgAttendance: number;
    cadets: {
        id: string;
        name: string;
        regimentalNumber: string;
        present: number;
        absent: number;
        late: number;
        percentage: number;
    }[];
}

export interface CampReportParams {
    campId?: string;
    startDate?: string;
    endDate?: string;
    campType?: string;
}

export interface CampReport {
    totalCamps: number;
    totalApplications: number;
    approvedApplications: number;
    camps: {
        id: string;
        name: string;
        type: string;
        dates: string;
        applications: number;
        approved: number;
        status: string;
    }[];
}
