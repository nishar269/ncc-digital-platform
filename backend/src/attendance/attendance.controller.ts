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
import { AttendanceService } from './attendance.service';
import { ClerkAuthGuard, RolesGuard } from '../auth/guards';
import { CurrentUser, Roles } from '../auth/decorators';
import { UserRole, AttendanceType } from '@prisma/client';
import {
    MarkAttendanceDto,
    BulkMarkAttendanceDto,
    UpdateAttendanceDto,
    OfflineSyncDto,
} from './dto';

@Controller('attendance')
@UseGuards(ClerkAuthGuard, RolesGuard)
export class AttendanceController {
    constructor(private attendanceService: AttendanceService) { }

    /**
     * Mark single attendance
     * POST /attendance
     */
    @Post()
    @Roles(UserRole.ANO, UserRole.SENIOR_CADET, UserRole.SUPER_ADMIN)
    async markAttendance(
        @CurrentUser('id') markerId: string,
        @Body() dto: MarkAttendanceDto,
    ) {
        return this.attendanceService.markAttendance(markerId, dto);
    }

    /**
     * Bulk mark attendance
     * POST /attendance/bulk
     */
    @Post('bulk')
    @Roles(UserRole.ANO, UserRole.SENIOR_CADET, UserRole.SUPER_ADMIN)
    async bulkMarkAttendance(
        @CurrentUser('id') markerId: string,
        @Body() dto: BulkMarkAttendanceDto,
    ) {
        return this.attendanceService.bulkMarkAttendance(markerId, dto);
    }

    /**
     * Sync offline attendance
     * POST /attendance/sync
     */
    @Post('sync')
    @Roles(UserRole.ANO, UserRole.SENIOR_CADET, UserRole.SUPER_ADMIN)
    async syncOfflineAttendance(
        @CurrentUser('id') markerId: string,
        @Body() dto: OfflineSyncDto,
    ) {
        return this.attendanceService.syncOfflineAttendance(markerId, dto);
    }

    /**
     * Get my attendance history
     * GET /attendance/me
     */
    @Get('me')
    async getMyAttendance(
        @CurrentUser('id') userId: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
        @Query('type') type?: AttendanceType,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
    ) {
        return this.attendanceService.getMyAttendance(userId, {
            page: page ? parseInt(page) : undefined,
            limit: limit ? parseInt(limit) : undefined,
            type,
            startDate,
            endDate,
        });
    }

    /**
     * Get my attendance statistics
     * GET /attendance/me/stats
     */
    @Get('me/stats')
    async getMyStats(
        @CurrentUser('id') userId: string,
        @Query('year') year?: string,
    ) {
        return this.attendanceService.getAttendanceStats(
            userId,
            userId,
            year ? parseInt(year) : undefined,
        );
    }

    /**
     * Get attendance for marking page
     * GET /attendance/date/:date
     */
    @Get('date/:date')
    @Roles(UserRole.ANO, UserRole.SENIOR_CADET, UserRole.SUPER_ADMIN)
    async getAttendanceForDate(
        @CurrentUser('id') requesterId: string,
        @Param('date') date: string,
        @Query('type') type: AttendanceType = AttendanceType.MORNING,
    ) {
        return this.attendanceService.getAttendanceForDate(requesterId, date, type);
    }

    /**
     * Get unit attendance report
     * GET /attendance/report
     */
    @Get('report')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async getUnitReport(
        @CurrentUser('id') requesterId: string,
        @Query('startDate') startDate: string,
        @Query('endDate') endDate: string,
    ) {
        return this.attendanceService.getUnitAttendanceReport(
            requesterId,
            startDate,
            endDate,
        );
    }

    /**
     * Get another user's attendance stats (ANO/Admin)
     * GET /attendance/user/:userId/stats
     */
    @Get('user/:userId/stats')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async getUserStats(
        @CurrentUser('id') requesterId: string,
        @Param('userId') targetUserId: string,
        @Query('year') year?: string,
    ) {
        return this.attendanceService.getAttendanceStats(
            requesterId,
            targetUserId,
            year ? parseInt(year) : undefined,
        );
    }

    /**
     * Update attendance record
     * PUT /attendance/:id
     */
    @Put(':id')
    @Roles(UserRole.ANO, UserRole.SENIOR_CADET, UserRole.SUPER_ADMIN)
    async updateAttendance(
        @CurrentUser('id') requesterId: string,
        @Param('id') attendanceId: string,
        @Body() dto: UpdateAttendanceDto,
    ) {
        return this.attendanceService.updateAttendance(requesterId, attendanceId, dto);
    }

    /**
     * Delete attendance record (Admin only)
     * DELETE /attendance/:id
     */
    @Delete(':id')
    @Roles(UserRole.SUPER_ADMIN)
    async deleteAttendance(
        @CurrentUser('id') requesterId: string,
        @Param('id') attendanceId: string,
    ) {
        return this.attendanceService.deleteAttendance(requesterId, attendanceId);
    }
}
