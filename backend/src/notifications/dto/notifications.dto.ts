import {
    IsString,
    IsOptional,
    IsEnum,
    IsBoolean,
    IsObject,
    MaxLength,
} from 'class-validator';
import { NotificationPriority } from '@prisma/client';

// Create Notification DTO (internal use)
export class CreateNotificationDto {
    @IsString()
    userId: string;

    @IsString()
    @MaxLength(200)
    title: string;

    @IsString()
    @MaxLength(1000)
    message: string;

    @IsString()
    type: string; // ANNOUNCEMENT, CAMP, ATTENDANCE, DOCUMENT, etc.

    @IsOptional()
    @IsEnum(NotificationPriority)
    priority?: NotificationPriority;

    @IsOptional()
    @IsObject()
    data?: any;
}

// Query DTO
export class NotificationQueryDto {
    page?: number;
    limit?: number;
    isRead?: boolean;
    type?: string;
}

// Mark Read DTO
export class MarkNotificationsReadDto {
    @IsOptional()
    @IsString({ each: true })
    notificationIds?: string[];

    @IsOptional()
    @IsBoolean()
    all?: boolean;
}
