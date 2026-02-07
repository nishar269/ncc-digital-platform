import { IsString, IsOptional, IsDateString, IsEnum, IsUUID } from 'class-validator';

export enum AchievementType {
    AWARD = 'AWARD',
    CERTIFICATE = 'CERTIFICATE',
    COMPETITION = 'COMPETITION',
    LEADERSHIP = 'LEADERSHIP',
    SPECIAL_MENTION = 'SPECIAL_MENTION',
    OTHER = 'OTHER',
}

export class CreateAchievementDto {
    @IsString()
    title: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsDateString()
    date: string;

    @IsEnum(AchievementType)
    type: AchievementType;

    @IsOptional()
    @IsString()
    imagePath?: string;

    @IsOptional()
    @IsUUID()
    userId?: string; // For ANO to add achievements for cadets
}

export class UpdateAchievementDto {
    @IsOptional()
    @IsString()
    title?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsDateString()
    date?: string;

    @IsOptional()
    @IsEnum(AchievementType)
    type?: AchievementType;

    @IsOptional()
    @IsString()
    imagePath?: string;
}

export class AchievementQueryDto {
    @IsOptional()
    @IsUUID()
    userId?: string;

    @IsOptional()
    @IsEnum(AchievementType)
    type?: AchievementType;

    @IsOptional()
    @IsString()
    search?: string;

    @IsOptional()
    page?: number;

    @IsOptional()
    limit?: number;
}
