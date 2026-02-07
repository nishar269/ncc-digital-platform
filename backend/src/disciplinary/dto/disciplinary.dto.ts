import { IsString, IsOptional, IsDateString, IsEnum, IsUUID } from 'class-validator';

export enum DisciplinaryStatus {
    PENDING = 'PENDING',
    RESOLVED = 'RESOLVED',
}

export class CreateDisciplinaryRecordDto {
    @IsUUID()
    userId: string;

    @IsString()
    incident: string;

    @IsDateString()
    date: string;

    @IsOptional()
    @IsString()
    actionTaken?: string;

    @IsOptional()
    @IsEnum(DisciplinaryStatus)
    status?: DisciplinaryStatus;

    @IsOptional()
    @IsString()
    remarks?: string;
}

export class UpdateDisciplinaryRecordDto {
    @IsOptional()
    @IsString()
    incident?: string;

    @IsOptional()
    @IsDateString()
    date?: string;

    @IsOptional()
    @IsString()
    actionTaken?: string;

    @IsOptional()
    @IsEnum(DisciplinaryStatus)
    status?: DisciplinaryStatus;

    @IsOptional()
    @IsString()
    remarks?: string;
}

export class DisciplinaryQueryDto {
    @IsOptional()
    @IsUUID()
    userId?: string;

    @IsOptional()
    @IsEnum(DisciplinaryStatus)
    status?: DisciplinaryStatus;

    @IsOptional()
    @IsString()
    search?: string;

    @IsOptional()
    page?: number;

    @IsOptional()
    limit?: number;
}
