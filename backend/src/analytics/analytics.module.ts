import { Module, Global } from '@nestjs/common';
import { AnalyticsController } from './analytics.controller';
import { PublicAnalyticsController } from './public-analytics.controller';
import { AnalyticsService } from './analytics.service';
import { PrismaModule } from '../prisma';

@Global()
@Module({
    imports: [PrismaModule],
    controllers: [AnalyticsController, PublicAnalyticsController],
    providers: [AnalyticsService],
    exports: [AnalyticsService],
})
export class AnalyticsModule { }
