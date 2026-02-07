// Attendance types - matching backend schema
export enum AttendanceType {
    MORNING = 'MORNING',
    EVENING = 'EVENING',
    SPECIAL = 'SPECIAL',
    CAMP = 'CAMP',
}

export enum AttendanceStatus {
    PRESENT = 'PRESENT',
    ABSENT = 'ABSENT',
    LATE = 'LATE',
    EXCUSED = 'EXCUSED',
}

// Display names
export const AttendanceTypeDisplayNames: Record<AttendanceType, string> = {
    [AttendanceType.MORNING]: 'Morning Parade',
    [AttendanceType.EVENING]: 'Evening Parade',
    [AttendanceType.SPECIAL]: 'Special Drill',
    [AttendanceType.CAMP]: 'Camp Attendance',
};

export const AttendanceStatusDisplayNames: Record<AttendanceStatus, string> = {
    [AttendanceStatus.PRESENT]: 'Present',
    [AttendanceStatus.ABSENT]: 'Absent',
    [AttendanceStatus.LATE]: 'Late',
    [AttendanceStatus.EXCUSED]: 'Excused',
};

// Status colors for UI
export const AttendanceStatusColors: Record<AttendanceStatus, { bg: string; text: string }> = {
    [AttendanceStatus.PRESENT]: { bg: 'rgba(16, 185, 129, 0.15)', text: '#10b981' },
    [AttendanceStatus.ABSENT]: { bg: 'rgba(239, 68, 68, 0.15)', text: '#ef4444' },
    [AttendanceStatus.LATE]: { bg: 'rgba(245, 158, 11, 0.15)', text: '#f59e0b' },
    [AttendanceStatus.EXCUSED]: { bg: 'rgba(59, 130, 246, 0.15)', text: '#3b82f6' },
};

// Attendance record
export interface AttendanceRecord {
    id: string;
    userId: string;
    date: string;
    type: AttendanceType;
    status: AttendanceStatus;
    markedBy: string;
    remarks?: string;
    drillType?: string;
    instructorId?: string;
    syncedAt?: string;
    createdAt: string;
    updatedAt: string;
    user?: {
        id: string;
        firstName: string;
        lastName: string;
        regimentalNumber: string;
    };
}

// Cadet with attendance for marking page
export interface CadetWithAttendance {
    id: string;
    regimentalNumber: string;
    firstName: string;
    lastName: string;
    wing?: string;
    rank?: string;
    profileImage?: string;
    attendance: AttendanceRecord | null;
}

// Attendance marking response
export interface AttendanceMarkingData {
    cadets: CadetWithAttendance[];
    summary: {
        date: string;
        type: AttendanceType;
        totalCadets: number;
        markedCount: number;
        presentCount: number;
        absentCount: number;
        lateCount: number;
        excusedCount: number;
    };
}

// Monthly attendance breakdown
export interface MonthlyAttendance {
    month: string;
    present: number;
    absent: number;
    late: number;
    excused: number;
    total: number;
    percentage: number;
}

// Attendance statistics
export interface AttendanceStats {
    year: number;
    totalDays: number;
    presentDays: number;
    absentDays: number;
    lateDays: number;
    excusedDays: number;
    attendancePercentage: number;
    monthlyBreakdown: MonthlyAttendance[];
    eligibility: {
        cCertificate: boolean;
        bCertificate: boolean;
        campEligible: boolean;
    };
    thresholds: {
        C_CERTIFICATE: number;
        B_CERTIFICATE: number;
        CAMP_ELIGIBILITY: number;
    };
}

// Bulk attendance request
export interface BulkAttendanceItem {
    userId: string;
    status: AttendanceStatus;
    remarks?: string;
}

export interface BulkMarkAttendanceRequest {
    date: string;
    type: AttendanceType;
    drillType?: string;
    attendances: BulkAttendanceItem[];
}

// Bulk attendance result
export interface BulkAttendanceResult {
    success: number;
    failed: number;
    duplicates: number;
    errors: string[];
}

// Mark single attendance request
export interface MarkAttendanceRequest {
    userId: string;
    date: string;
    type: AttendanceType;
    status: AttendanceStatus;
    remarks?: string;
    drillType?: string;
    instructorId?: string;
}

// Offline sync request
export interface OfflineSyncRequest {
    records: MarkAttendanceRequest[];
    syncTimestamp: string;
}

// Offline sync result
export interface OfflineSyncResult {
    synced: number;
    skipped: number;
    failed: number;
}

// Unit report cadet
export interface UnitReportCadet {
    id: string;
    regimentalNumber: string;
    name: string;
    wing?: string;
    rank?: string;
    totalDays: number;
    presentDays: number;
    lateDays: number;
    absentDays: number;
    attendancePercentage: number;
    eligible: {
        camp: boolean;
        cCertificate: boolean;
        bCertificate: boolean;
    };
}

// Unit attendance report
export interface UnitAttendanceReport {
    report: UnitReportCadet[];
    summary: {
        totalCadets: number;
        averageAttendance: number;
        campEligible: number;
        belowThreshold: number;
    };
}

// Offline attendance record (for IndexedDB)
export interface OfflineAttendanceRecord extends MarkAttendanceRequest {
    localId: string;
    isSynced: boolean;
    createdAt: string;
}
