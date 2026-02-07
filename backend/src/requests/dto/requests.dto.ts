import {
    IsString,
    IsOptional,
    IsEnum,
    IsDateString,
    IsObject,
    MaxLength,
} from 'class-validator';
import { RequestType, RequestStatus } from '@prisma/client';

// Create Request DTO
export class CreateRequestDto {
    @IsEnum(RequestType)
    type: RequestType;

    @IsString()
    @MaxLength(200)
    title: string;

    @IsString()
    @MaxLength(2000)
    description: string;

    @IsOptional()
    @IsObject()
    data?: {
        // Leave request data
        startDate?: string;
        endDate?: string;
        leaveType?: string;
        // Attendance correction data
        attendanceDate?: string;
        currentStatus?: string;
        requestedStatus?: string;
        attendanceId?: string;
        // Document verification data
        documentId?: string;
        documentType?: string;
        // General data
        [key: string]: any;
    };
}

// Update Request DTO (user can update their own pending request)
export class UpdateRequestDto {
    @IsOptional()
    @IsString()
    @MaxLength(200)
    title?: string;

    @IsOptional()
    @IsString()
    @MaxLength(2000)
    description?: string;

    @IsOptional()
    @IsObject()
    data?: Record<string, any>;
}

// Process Request DTO (ANO/Admin)
export class ProcessRequestDto {
    @IsEnum(RequestStatus)
    status: RequestStatus;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    reviewRemarks?: string;
}

// Query DTO
export class RequestQueryDto {
    page?: number;
    limit?: number;
    type?: RequestType;
    status?: RequestStatus;
    userId?: string;
    startDate?: string;
    endDate?: string;
}
