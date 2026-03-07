import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
    UseInterceptors,
    UploadedFile,
    ParseFilePipe,
    MaxFileSizeValidator,
    FileTypeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DocumentsService } from './documents.service';
import { ClerkAuthGuard, RolesGuard } from '../auth/guards';
import { CurrentUser, Roles } from '../auth/decorators';
import { UserRole, DocumentType } from '@prisma/client';
import { UploadDocumentDto, UpdateDocumentDto } from './dto';

@Controller('documents')
@UseGuards(ClerkAuthGuard, RolesGuard)
export class DocumentsController {
    constructor(private documentsService: DocumentsService) { }

    /**
     * Upload a document
     * POST /documents
     */
    @Post()
    @UseInterceptors(FileInterceptor('file'))
    async uploadDocument(
        @CurrentUser('id') userId: string,
        @Body() dto: UploadDocumentDto,
        @UploadedFile(
            new ParseFilePipe({
                validators: [
                    new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), // 5MB
                    new FileTypeValidator({ fileType: /(pdf|png|jpg|jpeg)$/ }),
                ],
            }),
        )
        file: Express.Multer.File,
    ) {
        return this.documentsService.uploadDocument(userId, dto, file);
    }

    /**
     * Get my documents
     * GET /documents/me
     */
    @Get('me')
    async getMyDocuments(
        @CurrentUser('id') userId: string,
        @Query('type') type?: DocumentType,
        @Query('isVerified') isVerified?: string,
    ) {
        return this.documentsService.getMyDocuments(userId, {
            type,
            isVerified: isVerified === 'true' ? true : isVerified === 'false' ? false : undefined,
        });
    }

    /**
     * Get pending documents for verification (ANO/Admin)
     * GET /documents/pending
     */
    @Get('pending')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async getPendingDocuments(
        @CurrentUser('id') requesterId: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
        @Query('type') type?: DocumentType,
    ) {
        return this.documentsService.getPendingDocuments(requesterId, {
            page: page ? parseInt(page) : undefined,
            limit: limit ? parseInt(limit) : undefined,
            type,
        });
    }

    /**
     * Get expiring documents (ANO/Admin)
     * GET /documents/expiring
     */
    @Get('expiring')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async getExpiringDocuments(
        @CurrentUser('id') requesterId: string,
        @Query('days') days?: string,
    ) {
        return this.documentsService.getExpiringDocuments(
            requesterId,
            days ? parseInt(days) : 30,
        );
    }

    /**
     * Get documents for a specific user (ANO/Admin)
     * GET /documents/user/:userId
     */
    @Get('user/:userId')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async getUserDocuments(
        @CurrentUser('id') requesterId: string,
        @Param('userId') targetUserId: string,
        @Query('type') type?: DocumentType,
    ) {
        return this.documentsService.getUserDocuments(requesterId, targetUserId, {
            type,
        });
    }

    /**
     * Get document by ID
     * GET /documents/:id
     */
    @Get(':id')
    async getDocumentById(
        @CurrentUser('id') requesterId: string,
        @Param('id') documentId: string,
    ) {
        return this.documentsService.getDocumentById(requesterId, documentId);
    }

    /**
     * Update document metadata
     * PUT /documents/:id
     */
    @Put(':id')
    async updateDocument(
        @CurrentUser('id') userId: string,
        @Param('id') documentId: string,
        @Body() dto: UpdateDocumentDto,
    ) {
        return this.documentsService.updateDocument(userId, documentId, dto);
    }

    /**
     * Delete document
     * DELETE /documents/:id
     */
    @Delete(':id')
    async deleteDocument(
        @CurrentUser('id') userId: string,
        @Param('id') documentId: string,
    ) {
        return this.documentsService.deleteDocument(userId, documentId);
    }

    /**
     * Verify document (ANO/Admin)
     * POST /documents/:id/verify
     */
    @Post(':id/verify')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async verifyDocument(
        @CurrentUser('id') reviewerId: string,
        @Param('id') documentId: string,
    ) {
        return this.documentsService.verifyDocument(reviewerId, documentId);
    }

    /**
     * Reject document (ANO/Admin)
     * POST /documents/:id/reject
     */
    @Post(':id/reject')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async rejectDocument(
        @CurrentUser('id') reviewerId: string,
        @Param('id') documentId: string,
        @Body('remarks') remarks?: string,
    ) {
        return this.documentsService.rejectDocument(reviewerId, documentId, remarks);
    }
}
