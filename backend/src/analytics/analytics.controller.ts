import {
    Controller,
    Get,
    Query,
    UseGuards,
} from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { ClerkAuthGuard } from '../auth/guards/clerk-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { AnalyticsQueryDto } from './dto';

@Controller('analytics')
@UseGuards(ClerkAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN, UserRole.ANO)
export class AnalyticsController {
    constructor(private readonly analyticsService: AnalyticsService) { }

    /**
     * Get dashboard statistics
     */
    @Get('dashboard')
    async getDashboardStats(@Query() dto: AnalyticsQueryDto) {
        return this.analyticsService.getDashboardStats(dto);
    }

    /**
     * Get user activity statistics
     */
    @Get('users')
    async getUserActivityStats(@Query() dto: AnalyticsQueryDto) {
        return this.analyticsService.getUserActivityStats(dto);
    }

    /**
     * Get system health status
     */
    @Get('system-health')
    async getSystemHealth() {
        return this.analyticsService.getSystemHealth();
    }

    /**
     * Get API usage statistics
     */
    @Get('api-usage')
    async getApiUsageStats(@Query() dto: AnalyticsQueryDto) {
        return this.analyticsService.getApiUsageStats(dto);
    }

    /**
     * Get recent activity logs
     */
    @Get('activity-logs')
    async getActivityLogs(@Query('limit') limit?: string) {
        return this.analyticsService.getActivityLogs(limit ? parseInt(limit) : 50);
    }
}
