import { IsOptional, IsString, IsBoolean, MaxLength } from 'class-validator';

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
    @MaxLength(200)
    doctorContact?: string;

    @IsOptional()
    @IsString()
    @MaxLength(200)
    healthInsurance?: string;
}

export class UpdateEmergencyContactDto {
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
    @MaxLength(20)
    emergencyPhone?: string;

    @IsOptional()
    @IsString()
    @MaxLength(20)
    emergencyPhone2?: string;
}

export class MedicalEmergencyResponseDto {
    // Emergency Contact
    emergencyName?: string;
    emergencyRelation?: string;
    emergencyPhone?: string;
    emergencyPhone2?: string;

    // Medical Info
    bloodGroup?: string;
    allergies?: string;
    medicalConditions?: string;
    medications?: string;
    doctorContact?: string;
    healthInsurance?: string;

    // User basic info
    userId: string;
    firstName?: string;
    lastName?: string;
    regimentalNumber?: string;
    profileImage?: string;
}
