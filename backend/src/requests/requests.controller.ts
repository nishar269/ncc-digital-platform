import {
    Controller,
    Get,
    Post,
    Put,
    Body,
    Param,
    Query,
    UseGuards,
} from '@nestjs/common';
import { RequestsService } from './requests.service';
import { ClerkAuthGuard, RolesGuard } from '../auth/guards';
import { CurrentUser, Roles } from '../auth/decorators';
import { UserRole, RequestType, RequestStatus } from '@prisma/client';
import { CreateRequestDto, UpdateRequestDto, ProcessRequestDto } from './dto';

@Controller('requests')
@UseGuards(ClerkAuthGuard, RolesGuard)
export class RequestsController {
    constructor(private requestsService: RequestsService) { }

    /**
     * Create a new request
     * POST /requests
     */
    @Post()
    async createRequest(
        @CurrentUser('id') userId: string,
        @Body() dto: CreateRequestDto,
    ) {
        return this.requestsService.createRequest(userId, dto);
    }

    /**
     * Get my requests
     * GET /requests/my
     */
    @Get('my')
    async getMyRequests(
        @CurrentUser('id') userId: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
        @Query('type') type?: RequestType,
        @Query('status') status?: RequestStatus,
    ) {
        return this.requestsService.getMyRequests(userId, {
            page: page ? parseInt(page) : undefined,
            limit: limit ? parseInt(limit) : undefined,
            type,
            status,
        });
    }

    /**
     * Get all requests (ANO/Admin)
     * GET /requests
     */
    @Get()
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async getAllRequests(
        @CurrentUser('id') requesterId: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
        @Query('type') type?: RequestType,
        @Query('status') status?: RequestStatus,
        @Query('userId') userId?: string,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
    ) {
        return this.requestsService.getAllRequests(requesterId, {
            page: page ? parseInt(page) : undefined,
            limit: limit ? parseInt(limit) : undefined,
            type,
            status,
            userId,
            startDate,
            endDate,
        });
    }

    /**
     * Get request statistics (ANO/Admin)
     * GET /requests/stats
     */
    @Get('stats')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async getRequestStats(@CurrentUser('id') requesterId: string) {
        return this.requestsService.getRequestStats(requesterId);
    }

    /**
     * Get a single request
     * GET /requests/:id
     */
    @Get(':id')
    async getRequestById(
        @CurrentUser('id') requesterId: string,
        @Param('id') requestId: string,
    ) {
        return this.requestsService.getRequestById(requesterId, requestId);
    }

    /**
     * Update own request
     * PUT /requests/:id
     */
    @Put(':id')
    async updateRequest(
        @CurrentUser('id') userId: string,
        @Param('id') requestId: string,
        @Body() dto: UpdateRequestDto,
    ) {
        return this.requestsService.updateRequest(userId, requestId, dto);
    }

    /**
     * Cancel own request
     * PUT /requests/:id/cancel
     */
    @Put(':id/cancel')
    async cancelRequest(
        @CurrentUser('id') userId: string,
        @Param('id') requestId: string,
    ) {
        return this.requestsService.cancelRequest(userId, requestId);
    }

    /**
     * Process a request (ANO/Admin)
     * PUT /requests/:id/process
     */
    @Put(':id/process')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async processRequest(
        @CurrentUser('id') reviewerId: string,
        @Param('id') requestId: string,
        @Body() dto: ProcessRequestDto,
    ) {
        return this.requestsService.processRequest(reviewerId, requestId, dto);
    }
}
