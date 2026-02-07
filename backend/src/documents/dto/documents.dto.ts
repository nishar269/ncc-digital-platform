import {
    IsString,
    IsOptional,
    IsEnum,
    IsDateString,
    MaxLength,
} from 'class-validator';
import { DocumentType } from '@prisma/client';

export class UploadDocumentDto {
    @IsEnum(DocumentType)
    type: DocumentType;

    @IsString()
    @MaxLength(255)
    name: string;

    @IsOptional()
    @IsDateString()
    expiryDate?: string;
}

export class UpdateDocumentDto {
    @IsOptional()
    @IsString()
    @MaxLength(255)
    name?: string;

    @IsOptional()
    @IsDateString()
    expiryDate?: string;
}

export class VerifyDocumentDto {
    @IsOptional()
    @IsString()
    @MaxLength(500)
    remarks?: string;
}

export class DocumentQueryDto {
    page?: number;
    limit?: number;
    type?: DocumentType;
    isVerified?: boolean;
    userId?: string;
}

export class DocumentResponseDto {
    id: string;
    userId: string;
    type: DocumentType;
    name: string;
    filePath: string;
    fileSize: number;
    mimeType: string;
    expiryDate?: Date;
    isVerified: boolean;
    verifiedAt?: Date;
    verifiedBy?: string;
    isArchived: boolean;
    createdAt: Date;
    updatedAt: Date;
}
