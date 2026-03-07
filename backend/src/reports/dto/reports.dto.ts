import { IsOptional, IsString, IsEnum, IsInt, Min, Max, IsDateString, IsArray } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { UserRole, Wing } from '@prisma/client';

export class SearchCadetsDto {
    @IsOptional()
    @IsString()
    query?: string; // Search term for name, regimental number, email

    @IsOptional()
    @IsEnum(UserRole)
    role?: UserRole;

    @IsOptional()
    @IsEnum(Wing)
    wing?: Wing;

    @IsOptional()
    @IsString()
    unitId?: string;

    @IsOptional()
    @IsString()
    collegeId?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    enrollmentYear?: number;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    @Max(100)
    minAttendance?: number;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    @Max(100)
    maxAttendance?: number;

    @IsOptional()
    @Transform(({ value }) => value === 'true')
    isVerified?: boolean;

    @IsOptional()
    @Transform(({ value }) => value === 'true')
    isActive?: boolean;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page?: number = 1;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit?: number = 20;

    @IsOptional()
    @IsString()
    sortBy?: string = 'lastName';

    @IsOptional()
    @IsString()
    sortOrder?: 'asc' | 'desc' = 'asc';
}

export class AttendanceReportDto {
    @IsOptional()
    @IsDateString()
    startDate?: string;

    @IsOptional()
    @IsDateString()
    endDate?: string;

    @IsOptional()
    @IsString()
    unitId?: string;

    @IsOptional()
    @IsString()
    collegeId?: string;

    @IsOptional()
    @IsEnum(Wing)
    wing?: Wing;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    @Max(100)
    minAttendance?: number;
}

export class CampReportDto {
    @IsOptional()
    @IsString()
    campId?: string;

    @IsOptional()
    @IsDateString()
    startDate?: string;

    @IsOptional()
    @IsDateString()
    endDate?: string;

    @IsOptional()
    @IsString()
    campType?: string;
}

export class ExportReportDto {
    @IsString()
    reportType: 'cadets' | 'attendance' | 'camps' | 'achievements' | 'disciplinary';

    @IsOptional()
    @IsString()
    format?: 'json' | 'csv' = 'csv';

    @IsOptional()
    filters?: Record<string, any>;
}

export interface CadetSearchResult {
    id: string;
    regimentalNumber?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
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

export interface ComplianceSummary {
    totalCadets: number;
    verifiedCadets: number;
    activeCadets: number;

    // Attendance compliance
    cadetsAbove75: number;
    cadetsBetween50And75: number;
    cadetsBelow50: number;

    // Document compliance
    cadetsWithIdProof: number;
    cadetsWithMedicalDocs: number;
    cadetsWithAllDocs: number;

    // Medical compliance
    cadetsWithEmergencyContact: number;
    cadetsWithBloodGroup: number;
    cadetsWithMedicalInfo: number;

    // Discipline
    pendingDisciplinaryActions: number;

    // By wing
    byWing: {
        wing: string;
        count: number;
        avgAttendance: number;
    }[];

    // By year
    byEnrollmentYear: {
        year: number;
        count: number;
    }[];
}

export interface AttendanceReport {
    period: { start: string; end: string };
    totalDrills: number;
    avgAttendance: number;
    cadets: {
        id: string;
        name: string;
        regimentalNumber?: string;
        present: number;
        absent: number;
        late: number;
        percentage: number;
    }[];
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
