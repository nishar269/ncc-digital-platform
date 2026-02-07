import {
    Injectable,
    NotFoundException,
    ForbiddenException,
    BadRequestException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma';
import { UserRole, DocumentType } from '@prisma/client';
import { UploadDocumentDto, UpdateDocumentDto, DocumentQueryDto } from './dto';
import * as path from 'path';
import * as fs from 'fs/promises';

@Injectable()
export class DocumentsService {
    private readonly uploadDir: string;
    private readonly maxFileSize = 5 * 1024 * 1024; // 5MB
    private readonly allowedMimeTypes = [
        'application/pdf',
        'image/png',
        'image/jpeg',
        'image/jpg',
    ];

    constructor(
        private prisma: PrismaService,
        private configService: ConfigService,
    ) {
        this.uploadDir = this.configService.get('UPLOAD_DIR') || './uploads';
    }

    /**
     * Upload a document for current user
     */
    async uploadDocument(
        userId: string,
        dto: UploadDocumentDto,
        file: Express.Multer.File,
    ) {
        // Validate file
        this.validateFile(file);

        // Generate unique filename
        const ext = path.extname(file.originalname);
        const filename = `${userId}-${dto.type}-${Date.now()}${ext}`;
        const filePath = path.join(this.uploadDir, 'documents', filename);

        // Ensure directory exists
        await fs.mkdir(path.dirname(filePath), { recursive: true });

        // Save file
        await fs.writeFile(filePath, file.buffer);

        // Create document record
        const document = await this.prisma.document.create({
            data: {
                userId,
                type: dto.type,
                name: dto.name,
                filePath: `/uploads/documents/${filename}`,
                fileSize: file.size,
                mimeType: file.mimetype,
                expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : null,
            },
        });

        // Log audit
        await this.logAudit(userId, 'UPLOAD_DOCUMENT', 'Document', document.id);

        return document;
    }

    /**
     * Get all documents for current user
     */
    async getMyDocuments(userId: string, query?: DocumentQueryDto) {
        const where: any = {
            userId,
            isArchived: false,
        };

        if (query?.type) where.type = query.type;
        if (query?.isVerified !== undefined) where.isVerified = query.isVerified;

        const documents = await this.prisma.document.findMany({
            where,
            orderBy: { createdAt: 'desc' },
        });

        return documents;
    }

    /**
     * Get document by ID
     */
    async getDocumentById(requesterId: string, documentId: string) {
        const document = await this.prisma.document.findUnique({
            where: { id: documentId },
            include: {
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        regimentalNumber: true,
                        unitId: true,
                    },
                },
            },
        });

        if (!document) {
            throw new NotFoundException('Document not found');
        }

        // Check authorization
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (!this.canAccessDocument(requester, document)) {
            throw new ForbiddenException('You do not have permission to access this document');
        }

        return document;
    }

    /**
     * Get documents for a specific user (ANO/Admin only)
     */
    async getUserDocuments(
        requesterId: string,
        targetUserId: string,
        query?: DocumentQueryDto,
    ) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        const targetUser = await this.prisma.user.findUnique({
            where: { id: targetUserId },
        });

        if (!requester || !targetUser) {
            throw new NotFoundException('User not found');
        }

        // Check authorization
        if (
            requesterId !== targetUserId &&
            requester.role !== UserRole.ANO &&
            requester.role !== UserRole.SUPER_ADMIN
        ) {
            throw new ForbiddenException('You do not have permission to view these documents');
        }

        // ANO can only view documents of cadets in their unit
        if (
            requester.role === UserRole.ANO &&
            requester.unitId !== targetUser.unitId
        ) {
            throw new ForbiddenException('You can only view documents of cadets in your unit');
        }

        const where: any = {
            userId: targetUserId,
            isArchived: false,
        };

        if (query?.type) where.type = query.type;
        if (query?.isVerified !== undefined) where.isVerified = query.isVerified;

        const documents = await this.prisma.document.findMany({
            where,
            orderBy: { createdAt: 'desc' },
        });

        return documents;
    }

    /**
     * Update document metadata
     */
    async updateDocument(
        userId: string,
        documentId: string,
        dto: UpdateDocumentDto,
    ) {
        const document = await this.prisma.document.findUnique({
            where: { id: documentId },
        });

        if (!document) {
            throw new NotFoundException('Document not found');
        }

        if (document.userId !== userId) {
            throw new ForbiddenException('You can only update your own documents');
        }

        if (document.isVerified) {
            throw new BadRequestException('Cannot update a verified document');
        }

        const updated = await this.prisma.document.update({
            where: { id: documentId },
            data: {
                name: dto.name,
                expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : undefined,
            },
        });

        // Log audit
        await this.logAudit(userId, 'UPDATE_DOCUMENT', 'Document', documentId);

        return updated;
    }

    /**
     * Delete (archive) document
     */
    async deleteDocument(userId: string, documentId: string) {
        const document = await this.prisma.document.findUnique({
            where: { id: documentId },
        });

        if (!document) {
            throw new NotFoundException('Document not found');
        }

        if (document.userId !== userId) {
            throw new ForbiddenException('You can only delete your own documents');
        }

        // Soft delete
        await this.prisma.document.update({
            where: { id: documentId },
            data: { isArchived: true },
        });

        // Log audit
        await this.logAudit(userId, 'DELETE_DOCUMENT', 'Document', documentId);

        return { message: 'Document deleted successfully' };
    }

    /**
     * Verify document (ANO/Admin only)
     */
    async verifyDocument(reviewerId: string, documentId: string) {
        const reviewer = await this.prisma.user.findUnique({
            where: { id: reviewerId },
        });

        if (
            reviewer?.role !== UserRole.ANO &&
            reviewer?.role !== UserRole.SUPER_ADMIN
        ) {
            throw new ForbiddenException('Only ANO or Admin can verify documents');
        }

        const document = await this.prisma.document.findUnique({
            where: { id: documentId },
            include: { user: true },
        });

        if (!document) {
            throw new NotFoundException('Document not found');
        }

        // ANO can only verify documents of cadets in their unit
        if (
            reviewer.role === UserRole.ANO &&
            reviewer.unitId !== document.user.unitId
        ) {
            throw new ForbiddenException('You can only verify documents of cadets in your unit');
        }

        const verified = await this.prisma.document.update({
            where: { id: documentId },
            data: {
                isVerified: true,
                verifiedAt: new Date(),
                verifiedBy: reviewerId,
            },
        });

        // Log audit
        await this.logAudit(reviewerId, 'VERIFY_DOCUMENT', 'Document', documentId);

        return verified;
    }

    /**
     * Reject document verification (ANO/Admin only)
     */
    async rejectDocument(reviewerId: string, documentId: string, remarks?: string) {
        const reviewer = await this.prisma.user.findUnique({
            where: { id: reviewerId },
        });

        if (
            reviewer?.role !== UserRole.ANO &&
            reviewer?.role !== UserRole.SUPER_ADMIN
        ) {
            throw new ForbiddenException('Only ANO or Admin can reject documents');
        }

        const document = await this.prisma.document.findUnique({
            where: { id: documentId },
        });

        if (!document) {
            throw new NotFoundException('Document not found');
        }

        // Archive the rejected document
        await this.prisma.document.update({
            where: { id: documentId },
            data: { isArchived: true },
        });

        // Create notification for user
        await this.prisma.notification.create({
            data: {
                userId: document.userId,
                title: 'Document Rejected',
                message: `Your document "${document.name}" has been rejected. ${remarks ? `Reason: ${remarks}` : 'Please re-upload a valid document.'}`,
                type: 'DOCUMENT',
                priority: 'MEDIUM',
            },
        });

        // Log audit
        await this.logAudit(reviewerId, 'REJECT_DOCUMENT', 'Document', documentId);

        return { message: 'Document rejected successfully' };
    }

    /**
     * Get all pending documents for verification (ANO/Admin)
     */
    async getPendingDocuments(requesterId: string, query?: DocumentQueryDto) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (
            requester?.role !== UserRole.ANO &&
            requester?.role !== UserRole.SUPER_ADMIN
        ) {
            throw new ForbiddenException('Only ANO or Admin can view pending documents');
        }

        const page = query?.page || 1;
        const limit = Math.min(query?.limit || 20, 100);
        const skip = (page - 1) * limit;

        const where: any = {
            isVerified: false,
            isArchived: false,
        };

        // Filter by type
        if (query?.type) where.type = query.type;

        // ANO can only see documents from their unit
        if (requester.role === UserRole.ANO && requester.unitId) {
            where.user = { unitId: requester.unitId };
        }

        const [documents, total] = await Promise.all([
            this.prisma.document.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'asc' },
                include: {
                    user: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            regimentalNumber: true,
                        },
                    },
                },
            }),
            this.prisma.document.count({ where }),
        ]);

        return {
            data: documents,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
                hasNextPage: page * limit < total,
                hasPreviousPage: page > 1,
            },
        };
    }

    /**
     * Get documents expiring soon
     */
    async getExpiringDocuments(requesterId: string, daysAhead: number = 30) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (
            requester?.role !== UserRole.ANO &&
            requester?.role !== UserRole.SUPER_ADMIN
        ) {
            throw new ForbiddenException('Only ANO or Admin can view expiring documents');
        }

        const futureDate = new Date();
        futureDate.setDate(futureDate.getDate() + daysAhead);

        const where: any = {
            expiryDate: {
                lte: futureDate,
                gte: new Date(),
            },
            isArchived: false,
        };

        // ANO can only see documents from their unit
        if (requester.role === UserRole.ANO && requester.unitId) {
            where.user = { unitId: requester.unitId };
        }

        const documents = await this.prisma.document.findMany({
            where,
            orderBy: { expiryDate: 'asc' },
            include: {
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        regimentalNumber: true,
                        email: true,
                    },
                },
            },
        });

        return documents;
    }

    // ============ Helper Methods ============

    private validateFile(file: Express.Multer.File) {
        if (!file) {
            throw new BadRequestException('No file provided');
        }

        if (file.size > this.maxFileSize) {
            throw new BadRequestException('File size exceeds 5MB limit');
        }

        if (!this.allowedMimeTypes.includes(file.mimetype)) {
            throw new BadRequestException(
                'Invalid file type. Allowed: PDF, PNG, JPG, JPEG',
            );
        }
    }

    private canAccessDocument(requester: any, document: any): boolean {
        // Owner can access
        if (requester.id === document.userId) return true;

        // Super Admin can access all
        if (requester.role === UserRole.SUPER_ADMIN) return true;

        // ANO can access documents in their unit
        if (
            requester.role === UserRole.ANO &&
            requester.unitId === document.user.unitId
        ) {
            return true;
        }

        return false;
    }

    private async logAudit(
        userId: string,
        action: string,
        entityType: string,
        entityId: string,
    ) {
        await this.prisma.auditLog.create({
            data: {
                userId,
                action,
                entityType,
                entityId,
            },
        });
    }
}
