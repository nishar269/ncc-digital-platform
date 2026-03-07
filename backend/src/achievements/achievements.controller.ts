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
import { AchievementsService } from './achievements.service';
import { ClerkAuthGuard, RolesGuard } from '../auth/guards';
import { CurrentUser, Roles } from '../auth/decorators';
import { UserRole } from '@prisma/client';
import {
    CreateAchievementDto,
    UpdateAchievementDto,
    AchievementType,
} from './dto';

@Controller('achievements')
@UseGuards(ClerkAuthGuard, RolesGuard)
export class AchievementsController {
    constructor(private achievementsService: AchievementsService) { }

    /**
     * Create a new achievement
     * POST /achievements
     */
    @Post()
    async createAchievement(
        @CurrentUser('id') creatorId: string,
        @Body() dto: CreateAchievementDto,
    ) {
        return this.achievementsService.createAchievement(creatorId, dto);
    }

    /**
     * Get all achievements
     * GET /achievements
     */
    @Get()
    async getAchievements(
        @CurrentUser('id') requesterId: string,
        @Query('userId') userId?: string,
        @Query('type') type?: AchievementType,
        @Query('search') search?: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
    ) {
        return this.achievementsService.getAchievements(requesterId, {
            userId,
            type,
            search,
            page: page ? parseInt(page) : undefined,
            limit: limit ? parseInt(limit) : undefined,
        });
    }

    /**
     * Get recent achievements for dashboard
     * GET /achievements/recent
     */
    @Get('recent')
    async getRecentAchievements(@Query('limit') limit?: string) {
        return this.achievementsService.getRecentAchievements(
            limit ? parseInt(limit) : 10
        );
    }

    /**
     * Get achievement statistics
     * GET /achievements/stats
     */
    @Get('stats')
    async getAchievementStats(
        @CurrentUser('id') requesterId: string,
        @Query('userId') userId?: string,
    ) {
        return this.achievementsService.getAchievementStats(requesterId, userId);
    }

    /**
     * Get a single achievement
     * GET /achievements/:id
     */
    @Get(':id')
    async getAchievementById(
        @CurrentUser('id') requesterId: string,
        @Param('id') achievementId: string,
    ) {
        return this.achievementsService.getAchievementById(requesterId, achievementId);
    }

    /**
     * Update an achievement
     * PUT /achievements/:id
     */
    @Put(':id')
    async updateAchievement(
        @CurrentUser('id') requesterId: string,
        @Param('id') achievementId: string,
        @Body() dto: UpdateAchievementDto,
    ) {
        return this.achievementsService.updateAchievement(
            requesterId,
            achievementId,
            dto
        );
    }

    /**
     * Delete an achievement
     * DELETE /achievements/:id
     */
    @Delete(':id')
    async deleteAchievement(
        @CurrentUser('id') requesterId: string,
        @Param('id') achievementId: string,
    ) {
        return this.achievementsService.deleteAchievement(requesterId, achievementId);
    }
}
