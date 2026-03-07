import {
    Controller,
    Get,
    Post,
    Body,
    Query,
    UseGuards,
    Request,
    Res,
    Header,
} from '@nestjs/common';
import * as express from 'express';
import { ReportsService } from './reports.service';
import { ClerkAuthGuard } from '../auth/guards/clerk-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { SearchCadetsDto, AttendanceReportDto, CampReportDto, ExportReportDto } from './dto';

@Controller('reports')
@UseGuards(ClerkAuthGuard, RolesGuard)
@Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
export class ReportsController {
    constructor(private readonly reportsService: ReportsService) { }

    /**
     * Search cadets with advanced filters
     */
    @Get('search/cadets')
    async searchCadets(
        @Request() req,
        @Query() dto: SearchCadetsDto
    ) {
        return this.reportsService.searchCadets(req.user.id, dto);
    }

    /**
     * Get compliance summary dashboard
     */
    @Get('compliance')
    async getComplianceSummary(@Request() req) {
        return this.reportsService.getComplianceSummary(req.user.id);
    }

    /**
     * Generate attendance report
     */
    @Get('attendance')
    async getAttendanceReport(
        @Request() req,
        @Query() dto: AttendanceReportDto
    ) {
        return this.reportsService.getAttendanceReport(req.user.id, dto);
    }

    /**
     * Generate camp report
     */
    @Get('camps')
    async getCampReport(
        @Request() req,
        @Query() dto: CampReportDto
    ) {
        return this.reportsService.getCampReport(req.user.id, dto);
    }

    /**
     * Export report as CSV
     */
    @Post('export')
    @Header('Content-Type', 'text/csv')
    async exportReport(
        @Request() req,
        @Body() dto: ExportReportDto,
        @Res() res: express.Response
    ) {
        const csvContent = await this.reportsService.exportReport(
            req.user.id,
            dto.reportType,
            dto.filters
        );

        const filename = `${dto.reportType}_report_${new Date().toISOString().split('T')[0]}.csv`;

        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.send(csvContent);
    }

    /**
     * Export cadets list
     */
    @Get('export/cadets')
    @Header('Content-Type', 'text/csv')
    async exportCadets(
        @Request() req,
        @Query() dto: SearchCadetsDto,
        @Res() res: express.Response
    ) {
        const csvContent = await this.reportsService.exportReport(req.user.id, 'cadets', dto);

        const filename = `cadets_export_${new Date().toISOString().split('T')[0]}.csv`;
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.send(csvContent);
    }

    /**
     * Export attendance report
     */
    @Get('export/attendance')
    @Header('Content-Type', 'text/csv')
    async exportAttendance(
        @Request() req,
        @Query() dto: AttendanceReportDto,
        @Res() res: express.Response
    ) {
        const csvContent = await this.reportsService.exportReport(req.user.id, 'attendance', dto);

        const filename = `attendance_report_${new Date().toISOString().split('T')[0]}.csv`;
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.send(csvContent);
    }

    /**
     * Export camps report
     */
    @Get('export/camps')
    @Header('Content-Type', 'text/csv')
    async exportCamps(
        @Request() req,
        @Query() dto: CampReportDto,
        @Res() res: express.Response
    ) {
        const csvContent = await this.reportsService.exportReport(req.user.id, 'camps', dto);

        const filename = `camps_report_${new Date().toISOString().split('T')[0]}.csv`;
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.send(csvContent);
    }
}
