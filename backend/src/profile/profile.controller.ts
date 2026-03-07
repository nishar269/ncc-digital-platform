import {
    Controller,
    Get,
    Put,
    Patch,
    Body,
    Param,
    Query,
    UseGuards,
} from '@nestjs/common';
import { ProfileService } from './profile.service';
import { ClerkAuthGuard, RolesGuard } from '../auth/guards';
import { CurrentUser, Roles } from '../auth/decorators';
import { UserRole } from '@prisma/client';
import {
    UpdateProfileDto,
    UpdateCadetProfileDto,
    UpdateMedicalInfoDto,
} from './dto';

@Controller('profile')
@UseGuards(ClerkAuthGuard, RolesGuard)
export class ProfileController {
    constructor(private profileService: ProfileService) { }

    /**
     * Get current user's profile
     * GET /profile/me
     */
    @Get('me')
    async getMyProfile(@CurrentUser('id') userId: string) {
        return this.profileService.getMyProfile(userId);
    }

    /**
     * Get remaining edit count
     * GET /profile/edits-remaining
     */
    @Get('edits-remaining')
    async getRemainingEdits(@CurrentUser('id') userId: string) {
        return this.profileService.getRemainingEdits(userId);
    }

    /**
     * Update current user's basic profile
     * PUT /profile/me
     */
    @Put('me')
    async updateMyProfile(
        @CurrentUser('id') userId: string,
        @Body() dto: UpdateProfileDto,
    ) {
        return this.profileService.updateMyProfile(userId, dto);
    }

    /**
     * Update cadet extended profile
     * PUT /profile/me/cadet-info
     */
    @Put('me/cadet-info')
    async updateCadetProfile(
        @CurrentUser('id') userId: string,
        @Body() dto: UpdateCadetProfileDto,
    ) {
        return this.profileService.updateCadetProfile(userId, dto);
    }

    /**
     * Update own medical info
     * PUT /profile/me/medical
     */
    @Put('me/medical')
    async updateMyMedicalInfo(
        @CurrentUser('id') userId: string,
        @Body() dto: UpdateMedicalInfoDto,
    ) {
        return this.profileService.updateMedicalInfo(userId, userId, dto);
    }

    /**
     * Acknowledge code of conduct
     * POST /profile/me/acknowledge-conduct
     */
    @Patch('me/acknowledge-conduct')
    async acknowledgeConductCode(@CurrentUser('id') userId: string) {
        return this.profileService.acknowledgeConductCode(userId);
    }

    /**
     * Get all cadets (ANO/Admin only)
     * GET /profile/cadets
     */
    @Get('cadets')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async getAllCadets(
        @CurrentUser('id') requesterId: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
        @Query('search') search?: string,
        @Query('wing') wing?: string,
        @Query('year') year?: string,
        @Query('unitId') unitId?: string,
        @Query('collegeId') collegeId?: string,
    ) {
        return this.profileService.getAllCadets(requesterId, {
            page: page ? parseInt(page) : undefined,
            limit: limit ? parseInt(limit) : undefined,
            search,
            wing,
            year: year ? parseInt(year) : undefined,
            unitId,
            collegeId,
        });
    }

    /**
     * Get specific user's profile (ANO/Admin/Senior viewing others)
     * GET /profile/:id
     */
    @Get(':id')
    async getProfileById(
        @CurrentUser('id') requesterId: string,
        @Param('id') targetUserId: string,
    ) {
        return this.profileService.getProfileById(requesterId, targetUserId);
    }

    /**
     * Update another user's medical info (ANO only)
     * PUT /profile/:id/medical
     */
    @Put(':id/medical')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async updateUserMedicalInfo(
        @CurrentUser('id') requesterId: string,
        @Param('id') targetUserId: string,
        @Body() dto: UpdateMedicalInfoDto,
    ) {
        return this.profileService.updateMedicalInfo(requesterId, targetUserId, dto);
    }
}
