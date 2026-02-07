import {
    IsString,
    IsOptional,
    IsEnum,
    IsEmail,
    IsArray,
    IsBoolean,
    MaxLength,
    IsUUID,
} from 'class-validator';
import { UserRole, Wing } from '@prisma/client';

// Query Users DTO
export class QueryUsersDto {
    page?: number;
    limit?: number;
    search?: string;
    role?: UserRole;
    wing?: Wing;
    unitId?: string;
    collegeId?: string;
    isActive?: boolean;
}

// Update User Role DTO (Admin only)
export class UpdateUserRoleDto {
    @IsEnum(UserRole)
    role: UserRole;
}

// Update User Status DTO (Admin only)
export class UpdateUserStatusDto {
    @IsBoolean()
    isActive: boolean;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    reason?: string;
}

// Bulk Update DTO
export class BulkUpdateUsersDto {
    @IsArray()
    @IsUUID('all', { each: true })
    userIds: string[];

    @IsOptional()
    @IsEnum(UserRole)
    role?: UserRole;

    @IsOptional()
    @IsBoolean()
    isActive?: boolean;

    @IsOptional()
    @IsUUID()
    unitId?: string;
}

// Admin Update User DTO
export class AdminUpdateUserDto {
    @IsOptional()
    @IsString()
    @MaxLength(100)
    firstName?: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    lastName?: string;

    @IsOptional()
    @IsEmail()
    email?: string;

    @IsOptional()
    @IsEnum(UserRole)
    role?: UserRole;

    @IsOptional()
    @IsEnum(Wing)
    wing?: Wing;

    @IsOptional()
    @IsString()
    rank?: string;

    @IsOptional()
    @IsUUID()
    unitId?: string;

    @IsOptional()
    @IsUUID()
    collegeId?: string;
}
