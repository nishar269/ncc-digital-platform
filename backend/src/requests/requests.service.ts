import {
    Injectable,
    NotFoundException,
    ForbiddenException,
    BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma';
import { UserRole, RequestType, RequestStatus, NotificationPriority } from '@prisma/client';
import {
    CreateRequestDto,
    UpdateRequestDto,
    ProcessRequestDto,
    RequestQueryDto,
} from './dto';

@Injectable()
export class RequestsService {
    constructor(private prisma: PrismaService) { }

    /**
     * Create a new request
     */
    async createRequest(userId: string, dto: CreateRequestDto) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        // Validate type-specific data
        this.validateRequestData(dto.type, dto.data);

        const request = await this.prisma.request.create({
            data: {
                type: dto.type,
                userId,
                title: dto.title,
                description: dto.description,
                data: dto.data,
                status: RequestStatus.PENDING,
            },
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
        });

        // Notify ANOs about new request
        await this.notifyANOs(request.id, dto.type, dto.title);

        await this.logAudit(userId, 'CREATE_REQUEST', 'Request', request.id);

        return request;
    }

    /**
     * Get user's own requests
     */
    async getMyRequests(userId: string, query: RequestQueryDto) {
        const page = query.page || 1;
        const limit = Math.min(query.limit || 20, 100);
        const skip = (page - 1) * limit;

        const where: any = { userId };

        if (query.type) where.type = query.type;
        if (query.status) where.status = query.status;

        const [requests, total] = await Promise.all([
            this.prisma.request.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    reviewer: {
                        select: { id: true, firstName: true, lastName: true },
                    },
                },
            }),
            this.prisma.request.count({ where }),
        ]);

        return {
            data: requests,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * Get all requests (ANO/Admin)
     */
    async getAllRequests(requesterId: string, query: RequestQueryDto) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (requester?.role !== UserRole.ANO && requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can view all requests');
        }

        const page = query.page || 1;
        const limit = Math.min(query.limit || 20, 100);
        const skip = (page - 1) * limit;

        const where: any = {};

        if (query.type) where.type = query.type;
        if (query.status) where.status = query.status;
        if (query.userId) where.userId = query.userId;
        if (query.startDate) {
            where.createdAt = { gte: new Date(query.startDate) };
        }
        if (query.endDate) {
            where.createdAt = { ...where.createdAt, lte: new Date(query.endDate) };
        }

        // ANO can only see requests from their unit
        if (requester.role === UserRole.ANO) {
            where.user = { unitId: requester.unitId };
        }

        const [requests, total, pendingCount] = await Promise.all([
            this.prisma.request.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    user: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            regimentalNumber: true,
                            wing: true,
                            rank: true,
                            profileImage: true,
                        },
                    },
                    reviewer: {
                        select: { id: true, firstName: true, lastName: true },
                    },
                },
            }),
            this.prisma.request.count({ where }),
            this.prisma.request.count({
                where: { ...where, status: RequestStatus.PENDING }
            }),
        ]);

        return {
            data: requests,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
                pendingCount,
            },
        };
    }

    /**
     * Get a single request
     */
    async getRequestById(requesterId: string, requestId: string) {
        const request = await this.prisma.request.findUnique({
            where: { id: requestId },
            include: {
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        regimentalNumber: true,
                        wing: true,
                        rank: true,
                    },
                },
                reviewer: {
                    select: { id: true, firstName: true, lastName: true },
                },
            },
        });

        if (!request) {
            throw new NotFoundException('Request not found');
        }

        // Check access
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (
            request.userId !== requesterId &&
            requester?.role !== UserRole.ANO &&
            requester?.role !== UserRole.SUPER_ADMIN
        ) {
            throw new ForbiddenException('You cannot view this request');
        }

        return request;
    }

    /**
     * Update own pending request
     */
    async updateRequest(userId: string, requestId: string, dto: UpdateRequestDto) {
        const request = await this.prisma.request.findUnique({
            where: { id: requestId },
        });

        if (!request) {
            throw new NotFoundException('Request not found');
        }

        if (request.userId !== userId) {
            throw new ForbiddenException('You can only update your own requests');
        }

        if (request.status !== RequestStatus.PENDING) {
            throw new BadRequestException('Can only update pending requests');
        }

        const updated = await this.prisma.request.update({
            where: { id: requestId },
            data: dto,
        });

        await this.logAudit(userId, 'UPDATE_REQUEST', 'Request', requestId);

        return updated;
    }

    /**
     * Cancel own request
     */
    async cancelRequest(userId: string, requestId: string) {
        const request = await this.prisma.request.findUnique({
            where: { id: requestId },
        });

        if (!request) {
            throw new NotFoundException('Request not found');
        }

        if (request.userId !== userId) {
            throw new ForbiddenException('You can only cancel your own requests');
        }

        if (request.status !== RequestStatus.PENDING) {
            throw new BadRequestException('Can only cancel pending requests');
        }

        const updated = await this.prisma.request.update({
            where: { id: requestId },
            data: { status: RequestStatus.CANCELLED },
        });

        await this.logAudit(userId, 'CANCEL_REQUEST', 'Request', requestId);

        return updated;
    }

    /**
     * Process a request (ANO/Admin)
     */
    async processRequest(
        reviewerId: string,
        requestId: string,
        dto: ProcessRequestDto,
    ) {
        const reviewer = await this.prisma.user.findUnique({
            where: { id: reviewerId },
        });

        if (reviewer?.role !== UserRole.ANO && reviewer?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can process requests');
        }

        const request = await this.prisma.request.findUnique({
            where: { id: requestId },
            include: { user: true },
        });

        if (!request) {
            throw new NotFoundException('Request not found');
        }

        if (request.status !== RequestStatus.PENDING) {
            throw new BadRequestException('Request has already been processed');
        }

        // Process type-specific actions if approved
        if (dto.status === RequestStatus.APPROVED) {
            await this.handleApprovedRequest(request);
        }

        const updated = await this.prisma.request.update({
            where: { id: requestId },
            data: {
                status: dto.status,
                reviewedBy: reviewerId,
                reviewedAt: new Date(),
                reviewRemarks: dto.reviewRemarks,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        regimentalNumber: true,
                    },
                },
                reviewer: {
                    select: { id: true, firstName: true, lastName: true },
                },
            },
        });

        // Notify user about decision
        await this.notifyUser(
            request.userId,
            dto.status,
            request.title,
            dto.reviewRemarks,
        );

        await this.logAudit(reviewerId, 'PROCESS_REQUEST', 'Request', requestId);

        return updated;
    }

    /**
     * Get request statistics (ANO/Admin)
     */
    async getRequestStats(requesterId: string) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
        });

        if (requester?.role !== UserRole.ANO && requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can view statistics');
        }

        const where: any = {};
        if (requester.role === UserRole.ANO) {
            where.user = { unitId: requester.unitId };
        }

        const [total, pending, approved, rejected] = await Promise.all([
            this.prisma.request.count({ where }),
            this.prisma.request.count({ where: { ...where, status: RequestStatus.PENDING } }),
            this.prisma.request.count({ where: { ...where, status: RequestStatus.APPROVED } }),
            this.prisma.request.count({ where: { ...where, status: RequestStatus.REJECTED } }),
        ]);

        // Count by type
        const byType = await this.prisma.request.groupBy({
            by: ['type'],
            where,
            _count: { id: true },
        });

        return {
            total,
            pending,
            approved,
            rejected,
            byType: byType.map((item) => ({
                type: item.type,
                count: item._count.id,
            })),
        };
    }

    // ============ Helper Methods ============

    private validateRequestData(type: RequestType, data?: any) {
        switch (type) {
            case RequestType.LEAVE:
                if (!data?.startDate || !data?.endDate) {
                    throw new BadRequestException('Leave request requires start and end dates');
                }
                break;
            case RequestType.ATTENDANCE_CORRECTION:
                if (!data?.attendanceDate || !data?.requestedStatus) {
                    throw new BadRequestException(
                        'Attendance correction requires date and requested status',
                    );
                }
                break;
            case RequestType.DOCUMENT_VERIFICATION:
                if (!data?.documentId) {
                    throw new BadRequestException(
                        'Document verification requires document ID',
                    );
                }
                break;
        }
    }

    private async handleApprovedRequest(request: any) {
        switch (request.type) {
            case RequestType.ATTENDANCE_CORRECTION:
                // Update attendance record if exists
                if (request.data?.attendanceId && request.data?.requestedStatus) {
                    await this.prisma.attendance.update({
                        where: { id: request.data.attendanceId },
                        data: { status: request.data.requestedStatus },
                    });
                }
                break;
            // Add more type-specific handlers as needed
        }
    }

    private async notifyANOs(requestId: string, type: RequestType, title: string) {
        // Get ANOs
        const anos = await this.prisma.user.findMany({
            where: { role: UserRole.ANO },
            select: { id: true },
        });

        if (anos.length > 0) {
            await this.prisma.notification.createMany({
                data: anos.map((ano) => ({
                    userId: ano.id,
                    title: 'New Request',
                    message: `New ${type.replace('_', ' ').toLowerCase()} request: ${title}`,
                    type: 'REQUEST',
                    priority: NotificationPriority.MEDIUM,
                    data: { requestId },
                })),
            });
        }
    }

    private async notifyUser(
        userId: string,
        status: RequestStatus,
        title: string,
        remarks?: string,
    ) {
        const statusText = status === RequestStatus.APPROVED ? 'approved' : 'rejected';

        await this.prisma.notification.create({
            data: {
                userId,
                title: `Request ${statusText}`,
                message: `Your request "${title}" has been ${statusText}.${remarks ? ` Remarks: ${remarks}` : ''
                    }`,
                type: 'REQUEST',
                priority: status === RequestStatus.APPROVED
                    ? NotificationPriority.MEDIUM
                    : NotificationPriority.HIGH,
                data: { status },
            },
        });
    }

    private async logAudit(
        userId: string,
        action: string,
        entityType: string,
        entityId: string,
        data?: any,
    ) {
        await this.prisma.auditLog.create({
            data: {
                userId,
                action,
                entityType,
                entityId,
                newData: data,
            },
        });
    }
}
