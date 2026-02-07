import {
    IsString,
    IsOptional,
    IsDateString,
    IsEnum,
    IsBoolean,
    MaxLength,
    Matches,
} from 'class-validator';
import { Wing, Gender } from '@prisma/client';

// Update basic profile info
export class UpdateProfileDto {
    @IsOptional()
    @IsString()
    @MaxLength(100)
    firstName?: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    lastName?: string;

    @IsOptional()
    @IsDateString()
    dateOfBirth?: string;

    @IsOptional()
    @IsEnum(Gender)
    gender?: Gender;

    @IsOptional()
    @IsString()
    @Matches(/^(A|B|AB|O)[+-]$/, { message: 'Invalid blood group format' })
    bloodGroup?: string;

    @IsOptional()
    @IsString()
    phone?: string;

    @IsOptional()
    @IsString()
    profileImage?: string;

    // NCC Details
    @IsOptional()
    @IsEnum(Wing)
    wing?: Wing;

    @IsOptional()
    @IsString()
    rank?: string;
}

// Update extended cadet profile
export class UpdateCadetProfileDto {
    // Address
    @IsOptional()
    @IsString()
    @MaxLength(500)
    permanentAddress?: string;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    currentAddress?: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    city?: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    state?: string;

    @IsOptional()
    @IsString()
    @Matches(/^\d{6}$/, { message: 'Pincode must be 6 digits' })
    pincode?: string;

    // Emergency Contact
    @IsOptional()
    @IsString()
    @MaxLength(100)
    emergencyName?: string;

    @IsOptional()
    @IsString()
    @MaxLength(50)
    emergencyRelation?: string;

    @IsOptional()
    @IsString()
    emergencyPhone?: string;

    @IsOptional()
    @IsString()
    emergencyPhone2?: string;
}

// Update medical info (restricted)
export class UpdateMedicalInfoDto {
    @IsOptional()
    @IsString()
    @MaxLength(500)
    allergies?: string;

    @IsOptional()
    @IsString()
    @MaxLength(1000)
    medicalConditions?: string;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    medications?: string;

    @IsOptional()
    @IsString()
    doctorContact?: string;

    @IsOptional()
    @IsString()
    healthInsurance?: string;
}

// Acknowledge conduct
export class AcknowledgeConductDto {
    @IsBoolean()
    acknowledged: boolean;
}

// Full profile response
export class ProfileResponseDto {
    id: string;
    regimentalNumber: string;
    email: string;
    phone?: string;
    role: string;
    firstName: string;
    lastName: string;
    dateOfBirth?: Date;
    gender?: string;
    bloodGroup?: string;
    profileImage?: string;
    wing?: string;
    rank?: string;
    enrollmentYear?: number;
    isVerified: boolean;
    isActive: boolean;
    profileEditCount: number;
    lastProfileEditAt?: Date;
    unit?: {
        id: string;
        code: string;
        name: string;
        battalion: string;
    };
    college?: {
        id: string;
        code: string;
        name: string;
    };
    cadetProfile?: {
        permanentAddress?: string;
        currentAddress?: string;
        city?: string;
        state?: string;
        pincode?: string;
        emergencyName?: string;
        emergencyRelation?: string;
        emergencyPhone?: string;
        emergencyPhone2?: string;
        conductAcknowledged: boolean;
        conductAcknowledgedAt?: Date;
    };
    createdAt: Date;
    updatedAt: Date;
}
