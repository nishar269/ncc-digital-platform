import {
    IsString,
    IsOptional,
    IsEnum,
    IsDateString,
    IsArray,
    IsNumber,
    IsBoolean,
    IsUUID,
    MaxLength,
    Min,
    ValidateNested,
    IsObject,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CampStatus, ApplicationStatus } from '@prisma/client';

// Create Camp DTO
export class CreateCampDto {
    @IsString()
    @MaxLength(200)
    name: string;

    @IsString()
    @MaxLength(50)
    type: string; // ATC, CATC, NIC, etc.

    @IsOptional()
    @IsString()
    @MaxLength(2000)
    description?: string;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    location?: string;

    @IsDateString()
    startDate: string;

    @IsDateString()
    endDate: string;

    @IsOptional()
    @IsDateString()
    registrationStart?: string;

    @IsOptional()
    @IsDateString()
    registrationEnd?: string;

    @IsOptional()
    @IsNumber()
    @Min(1)
    maxParticipants?: number;

    @IsOptional()
    @IsObject()
    eligibilityRules?: {
        minAttendancePerc?: number;
        eligibleWings?: string[];
        eligibleRoles?: string[];
        kitRequirements?: string[];
    };

    @IsOptional()
    @IsUUID()
    unitId?: string;
}

// Update Camp DTO
export class UpdateCampDto {
    @IsOptional()
    @IsString()
    @MaxLength(200)
    name?: string;

    @IsOptional()
    @IsString()
    @MaxLength(50)
    type?: string;

    @IsOptional()
    @IsString()
    @MaxLength(2000)
    description?: string;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    location?: string;

    @IsOptional()
    @IsDateString()
    startDate?: string;

    @IsOptional()
    @IsDateString()
    endDate?: string;

    @IsOptional()
    @IsDateString()
    registrationStart?: string;

    @IsOptional()
    @IsDateString()
    registrationEnd?: string;

    @IsOptional()
    @IsNumber()
    @Min(1)
    maxParticipants?: number;

    @IsOptional()
    @IsObject()
    eligibilityRules?: {
        minAttendancePerc?: number;
        eligibleWings?: string[];
        eligibleRoles?: string[];
        kitRequirements?: string[];
    };

    @IsOptional()
    @IsEnum(CampStatus)
    status?: CampStatus;
}

// Camp Application DTO
export class ApplyForCampDto {
    @IsOptional()
    @IsString()
    @MaxLength(500)
    remarks?: string;
}

// Process Application DTO (ANO/Admin)
export class ProcessApplicationDto {
    @IsEnum(ApplicationStatus)
    status: ApplicationStatus;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    remarks?: string;
}

// Query DTOs
export class CampQueryDto {
    page?: number;
    limit?: number;
    type?: string;
    status?: CampStatus;
    startDate?: string;
    endDate?: string;
    unitId?: string;
    search?: string;
}

export class ApplicationQueryDto {
    page?: number;
    limit?: number;
    status?: ApplicationStatus;
    campId?: string;
}

// Camp Statistics
export class CampStatsDto {
    totalApplications: number;
    approvedCount: number;
    pendingCount: number;
    rejectedCount: number;
    waitlistedCount: number;
    slotsRemaining: number;
}
