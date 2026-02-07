import {
    IsString,
    IsOptional,
    IsEnum,
    IsDateString,
    IsArray,
    ValidateNested,
    IsUUID,
    MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { AttendanceType, AttendanceStatus } from '@prisma/client';

// Mark single attendance
export class MarkAttendanceDto {
    @IsUUID()
    userId: string;

    @IsDateString()
    date: string;

    @IsEnum(AttendanceType)
    type: AttendanceType;

    @IsEnum(AttendanceStatus)
    status: AttendanceStatus;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    remarks?: string;

    @IsOptional()
    @IsString()
    drillType?: string;

    @IsOptional()
    @IsUUID()
    instructorId?: string;
}

// Bulk mark attendance (for offline sync)
export class BulkAttendanceItemDto {
    @IsUUID()
    userId: string;

    @IsEnum(AttendanceStatus)
    status: AttendanceStatus;

    @IsOptional()
    @IsString()
    remarks?: string;
}

export class BulkMarkAttendanceDto {
    @IsDateString()
    date: string;

    @IsEnum(AttendanceType)
    type: AttendanceType;

    @IsOptional()
    @IsString()
    drillType?: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => BulkAttendanceItemDto)
    attendances: BulkAttendanceItemDto[];
}

// Update attendance
export class UpdateAttendanceDto {
    @IsOptional()
    @IsEnum(AttendanceStatus)
    status?: AttendanceStatus;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    remarks?: string;
}

// Query attendance
export class AttendanceQueryDto {
    page?: number;
    limit?: number;
    userId?: string;
    type?: AttendanceType;
    status?: AttendanceStatus;
    startDate?: string;
    endDate?: string;
    drillType?: string;
}

// Attendance stats response
export class AttendanceStatsDto {
    totalDays: number;
    presentDays: number;
    absentDays: number;
    lateDays: number;
    excusedDays: number;
    attendancePercentage: number;
    monthlyBreakdown: {
        month: string;
        present: number;
        absent: number;
        total: number;
        percentage: number;
    }[];
}

// Offline sync payload
export class OfflineSyncDto {
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => MarkAttendanceDto)
    records: MarkAttendanceDto[];

    @IsDateString()
    syncTimestamp: string;
}

// Attendance record response
export class AttendanceResponseDto {
    id: string;
    userId: string;
    date: Date;
    type: AttendanceType;
    status: AttendanceStatus;
    markedBy: string;
    remarks?: string;
    drillType?: string;
    instructorId?: string;
    syncedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
    user?: {
        id: string;
        firstName: string;
        lastName: string;
        regimentalNumber: string;
    };
}

// Daily attendance summary for marking
export class DailyAttendanceSummaryDto {
    date: string;
    type: AttendanceType;
    totalCadets: number;
    markedCount: number;
    presentCount: number;
    absentCount: number;
    lateCount: number;
    excusedCount: number;
    unmarkedCadets: {
        id: string;
        regimentalNumber: string;
        firstName: string;
        lastName: string;
    }[];
}
