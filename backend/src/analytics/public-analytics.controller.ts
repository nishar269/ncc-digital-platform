import { Controller, Get } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';

@Controller('public/stats')
export class PublicAnalyticsController {
    constructor(private readonly analyticsService: AnalyticsService) {}

    @Get()
    async getPublicStats() {
        return this.analyticsService.getPublicStats();
    }
}
