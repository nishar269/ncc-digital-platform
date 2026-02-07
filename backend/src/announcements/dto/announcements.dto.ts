import {
    IsString,
    IsOptional,
    IsEnum,
    IsDateString,
    IsArray,
    IsBoolean,
    IsUUID,
    MaxLength,
    ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { NotificationPriority, UserRole } from '@prisma/client';

// Create Announcement DTO
export class CreateAnnouncementDto {
    @IsString()
    @MaxLength(200)
    title: string;

    @IsString()
    @MaxLength(5000)
    content: string;

    @IsOptional()
    @IsEnum(NotificationPriority)
    priority?: NotificationPriority;

    @IsOptional()
    @IsArray()
    @IsEnum(UserRole, { each: true })
    targetRoles?: UserRole[];

    @IsOptional()
    @IsDateString()
    publishedAt?: string;

    @IsOptional()
    @IsDateString()
    expiresAt?: string;

    @IsOptional()
    @IsBoolean()
    isPublished?: boolean;

    @IsOptional()
    @IsBoolean()
    isPinned?: boolean;
}

// Update Announcement DTO
export class UpdateAnnouncementDto {
    @IsOptional()
    @IsString()
    @MaxLength(200)
    title?: string;

    @IsOptional()
    @IsString()
    @MaxLength(5000)
    content?: string;

    @IsOptional()
    @IsEnum(NotificationPriority)
    priority?: NotificationPriority;

    @IsOptional()
    @IsArray()
    @IsEnum(UserRole, { each: true })
    targetRoles?: UserRole[];

    @IsOptional()
    @IsDateString()
    publishedAt?: string;

    @IsOptional()
    @IsDateString()
    expiresAt?: string;

    @IsOptional()
    @IsBoolean()
    isPublished?: boolean;

    @IsOptional()
    @IsBoolean()
    isPinned?: boolean;
}

// Query DTO
export class AnnouncementQueryDto {
    page?: number;
    limit?: number;
    priority?: NotificationPriority;
    isPublished?: boolean;
    isPinned?: boolean;
    search?: string;
}
