import {
    IsString,
    IsOptional,
    IsDateString,
    IsBoolean,
    MaxLength,
} from 'class-validator';

// Create Calendar Event DTO
export class CreateCalendarEventDto {
    @IsString()
    @MaxLength(200)
    title: string;

    @IsOptional()
    @IsString()
    @MaxLength(2000)
    description?: string;

    @IsString()
    @MaxLength(50)
    eventType: string; // DRILL, CAMP, EXAM, HOLIDAY, PARADE, INSPECTION, etc.

    @IsDateString()
    startDate: string;

    @IsOptional()
    @IsDateString()
    endDate?: string;

    @IsOptional()
    @IsBoolean()
    allDay?: boolean;

    @IsOptional()
    @IsString()
    @MaxLength(200)
    location?: string;
}

// Update Calendar Event DTO
export class UpdateCalendarEventDto {
    @IsOptional()
    @IsString()
    @MaxLength(200)
    title?: string;

    @IsOptional()
    @IsString()
    @MaxLength(2000)
    description?: string;

    @IsOptional()
    @IsString()
    @MaxLength(50)
    eventType?: string;

    @IsOptional()
    @IsDateString()
    startDate?: string;

    @IsOptional()
    @IsDateString()
    endDate?: string;

    @IsOptional()
    @IsBoolean()
    allDay?: boolean;

    @IsOptional()
    @IsString()
    @MaxLength(200)
    location?: string;
}

// Query DTO
export class CalendarEventQueryDto {
    startDate?: string;
    endDate?: string;
    eventType?: string;
    month?: number; // 1-12
    year?: number;
}
