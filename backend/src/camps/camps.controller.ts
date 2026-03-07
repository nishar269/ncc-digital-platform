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
} from '@nestjs/common';
import { CampsService } from './camps.service';
import { ClerkAuthGuard, RolesGuard } from '../auth/guards';
import { CurrentUser, Roles } from '../auth/decorators';
import { UserRole, CampStatus, ApplicationStatus } from '@prisma/client';
import {
    CreateCampDto,
    UpdateCampDto,
    ApplyForCampDto,
    ProcessApplicationDto,
} from './dto';

@Controller('camps')
@UseGuards(ClerkAuthGuard, RolesGuard)
export class CampsController {
    constructor(private campsService: CampsService) { }

    /**
     * Create a new camp
     * POST /camps
     */
    @Post()
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async createCamp(
        @CurrentUser('id') creatorId: string,
        @Body() dto: CreateCampDto,
    ) {
        return this.campsService.createCamp(creatorId, dto);
    }

    /**
     * Get all camps
     * GET /camps
     */
    @Get()
    async getCamps(
        @CurrentUser('id') requesterId: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
        @Query('type') type?: string,
        @Query('status') status?: CampStatus,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
        @Query('search') search?: string,
    ) {
        return this.campsService.getCamps(requesterId, {
            page: page ? parseInt(page) : undefined,
            limit: limit ? parseInt(limit) : undefined,
            type,
            status,
            startDate,
            endDate,
            search,
        });
    }

    /**
     * Get my applications
     * GET /camps/my-applications
     */
    @Get('my-applications')
    async getMyApplications(
        @CurrentUser('id') userId: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
        @Query('status') status?: ApplicationStatus,
    ) {
        return this.campsService.getMyApplications(userId, {
            page: page ? parseInt(page) : undefined,
            limit: limit ? parseInt(limit) : undefined,
            status,
        });
    }

    /**
     * Get a single camp
     * GET /camps/:id
     */
    @Get(':id')
    async getCampById(@Param('id') campId: string) {
        return this.campsService.getCampById(campId);
    }

    /**
     * Update a camp
     * PUT /camps/:id
     */
    @Put(':id')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async updateCamp(
        @CurrentUser('id') requesterId: string,
        @Param('id') campId: string,
        @Body() dto: UpdateCampDto,
    ) {
        return this.campsService.updateCamp(requesterId, campId, dto);
    }

    /**
     * Delete/Cancel a camp
     * DELETE /camps/:id
     */
    @Delete(':id')
    @Roles(UserRole.SUPER_ADMIN)
    async deleteCamp(
        @CurrentUser('id') requesterId: string,
        @Param('id') campId: string,
    ) {
        return this.campsService.deleteCamp(requesterId, campId);
    }

    /**
     * Apply for a camp
     * POST /camps/:id/apply
     */
    @Post(':id/apply')
    async applyForCamp(
        @CurrentUser('id') userId: string,
        @Param('id') campId: string,
        @Body() dto: ApplyForCampDto,
    ) {
        return this.campsService.applyForCamp(userId, campId, dto);
    }

    /**
     * Withdraw own application
     * DELETE /camps/applications/:applicationId
     */
    @Delete('applications/:applicationId')
    async withdrawApplication(
        @CurrentUser('id') userId: string,
        @Param('applicationId') applicationId: string,
    ) {
        return this.campsService.withdrawApplication(userId, applicationId);
    }

    /**
     * Get camp applications (ANO/Admin)
     * GET /camps/:id/applications
     */
    @Get(':id/applications')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async getCampApplications(
        @CurrentUser('id') requesterId: string,
        @Param('id') campId: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
        @Query('status') status?: ApplicationStatus,
    ) {
        return this.campsService.getCampApplications(requesterId, campId, {
            page: page ? parseInt(page) : undefined,
            limit: limit ? parseInt(limit) : undefined,
            status,
        });
    }

    /**
     * Process application (approve/reject)
     * PUT /camps/applications/:applicationId/process
     */
    @Put('applications/:applicationId/process')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async processApplication(
        @CurrentUser('id') requesterId: string,
        @Param('applicationId') applicationId: string,
        @Body() dto: ProcessApplicationDto,
    ) {
        return this.campsService.processApplication(requesterId, applicationId, dto);
    }

    /**
     * Get camp statistics
     * GET /camps/:id/stats
     */
    @Get(':id/stats')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async getCampStats(
        @CurrentUser('id') requesterId: string,
        @Param('id') campId: string,
    ) {
        return this.campsService.getCampStats(requesterId, campId);
    }
}
