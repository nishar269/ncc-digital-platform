import {
    IsEmail,
    IsEnum,
    IsNotEmpty,
    IsOptional,
    IsString,
    MinLength,
    Matches,
} from 'class-validator';
import { UserRole } from '@prisma/client';

export class RegisterDto {
    @IsNotEmpty()
    @IsString()
    @Matches(
        /^[A-Z]{2}\/?(?:\d{2}|\d{4})\/?(?:SDA|SDW|JDA|JWA|ANO)\/?[0-9]{1,6}(?:\/[0-9]{1,6})?$/i,
        {
            message: 'Invalid regimental number format. Expected format: AP2021SDA500269 or AP21SDA500269. Division must be SDA, SDW, JDA, JWA (for cadets) or ANO (for officers).',
        },
    )
    regimentalNumber: string;

    @IsOptional()
    @IsEmail()
    email?: string;

    @IsOptional()
    @IsString()
    phone?: string;

    @IsOptional()
    @IsString()
    @MinLength(8)
    password?: string;

    @IsOptional()
    @IsString()
    confirmPassword?: string;

    @IsOptional()
    @IsString()
    firstName?: string;

    @IsOptional()
    @IsString()
    lastName?: string;

    @IsOptional()
    @IsEnum(UserRole)
    role?: UserRole;

    @IsOptional()
    @IsString()
    unitId?: string;

    @IsOptional()
    @IsString()
    collegeId?: string;
}

export class LoginDto {
    @IsNotEmpty()
    @IsString()
    regimentalNumber: string;

    @IsNotEmpty()
    @IsString()
    password: string;
}

export class VerifyOtpDto {
    @IsNotEmpty()
    @IsString()
    regimentalNumber: string;

    @IsNotEmpty()
    @IsString()
    @MinLength(6)
    otp: string;
}

export class ResendOtpDto {
    @IsNotEmpty()
    @IsString()
    regimentalNumber: string;
}

export class RefreshTokenDto {
    @IsNotEmpty()
    @IsString()
    refreshToken: string;
}

export class ForgotPasswordDto {
    @IsNotEmpty()
    @IsEmail()
    email: string;
}

export class ResetPasswordDto {
    @IsNotEmpty()
    @IsString()
    token: string;

    @IsNotEmpty()
    @IsString()
    @MinLength(8)
    password: string;
}
