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
import { DisciplinaryService } from './disciplinary.service';
import { ClerkAuthGuard, RolesGuard } from '../auth/guards';
import { CurrentUser, Roles } from '../auth/decorators';
import { UserRole } from '@prisma/client';
import {
    CreateDisciplinaryRecordDto,
    UpdateDisciplinaryRecordDto,
    DisciplinaryStatus,
} from './dto';

@Controller('disciplinary')
@UseGuards(ClerkAuthGuard, RolesGuard)
export class DisciplinaryController {
    constructor(private disciplinaryService: DisciplinaryService) { }

    /**
     * Create a new disciplinary record
     * POST /disciplinary
     */
    @Post()
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async createRecord(
        @CurrentUser('id') recorderId: string,
        @Body() dto: CreateDisciplinaryRecordDto,
    ) {
        return this.disciplinaryService.createRecord(recorderId, dto);
    }

    /**
     * Get all disciplinary records
     * GET /disciplinary
     */
    @Get()
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async getRecords(
        @CurrentUser('id') requesterId: string,
        @Query('userId') userId?: string,
        @Query('status') status?: DisciplinaryStatus,
        @Query('search') search?: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
    ) {
        return this.disciplinaryService.getRecords(requesterId, {
            userId,
            status,
            search,
            page: page ? parseInt(page) : undefined,
            limit: limit ? parseInt(limit) : undefined,
        });
    }

    /**
     * Get disciplinary statistics
     * GET /disciplinary/stats
     */
    @Get('stats')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async getStats(@CurrentUser('id') requesterId: string) {
        return this.disciplinaryService.getStats(requesterId);
    }

    /**
     * Get a single disciplinary record
     * GET /disciplinary/:id
     */
    @Get(':id')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async getRecordById(
        @CurrentUser('id') requesterId: string,
        @Param('id') recordId: string,
    ) {
        return this.disciplinaryService.getRecordById(requesterId, recordId);
    }

    /**
     * Update a disciplinary record
     * PUT /disciplinary/:id
     */
    @Put(':id')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async updateRecord(
        @CurrentUser('id') requesterId: string,
        @Param('id') recordId: string,
        @Body() dto: UpdateDisciplinaryRecordDto,
    ) {
        return this.disciplinaryService.updateRecord(requesterId, recordId, dto);
    }

    /**
     * Resolve a disciplinary record
     * PUT /disciplinary/:id/resolve
     */
    @Put(':id/resolve')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async resolveRecord(
        @CurrentUser('id') requesterId: string,
        @Param('id') recordId: string,
        @Body('resolution') resolution: string,
    ) {
        return this.disciplinaryService.resolveRecord(requesterId, recordId, resolution);
    }

    /**
     * Delete a disciplinary record
     * DELETE /disciplinary/:id
     */
    @Delete(':id')
    @Roles(UserRole.SUPER_ADMIN)
    async deleteRecord(
        @CurrentUser('id') requesterId: string,
        @Param('id') recordId: string,
    ) {
        return this.disciplinaryService.deleteRecord(requesterId, recordId);
    }
}
