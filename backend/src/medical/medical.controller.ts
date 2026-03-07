import {
    Controller,
    Get,
    Patch,
    Body,
    Param,
    Query,
    UseGuards,
    Request,
} from '@nestjs/common';
import { MedicalService } from './medical.service';
import { ClerkAuthGuard } from '../auth/guards/clerk-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { UpdateMedicalInfoDto, UpdateEmergencyContactDto } from './dto';

@Controller('medical')
@UseGuards(ClerkAuthGuard)
export class MedicalController {
    constructor(private readonly medicalService: MedicalService) { }

    /**
     * Get own medical info
     */
    @Get('me')
    async getMyMedicalInfo(@Request() req) {
        return this.medicalService.getMedicalInfo(req.user.id, req.user.id);
    }

    /**
     * Get medical info for a specific user (requires permission)
     */
    @Get('user/:userId')
    async getMedicalInfo(
        @Request() req,
        @Param('userId') userId: string
    ) {
        return this.medicalService.getMedicalInfo(req.user.id, userId);
    }

    /**
     * Update own medical info
     */
    @Patch('me/medical')
    async updateMyMedicalInfo(
        @Request() req,
        @Body() dto: UpdateMedicalInfoDto
    ) {
        return this.medicalService.updateMedicalInfo(req.user.id, req.user.id, dto);
    }

    /**
     * Update medical info for a specific user (ANO/Admin only)
     */
    @Patch('user/:userId/medical')
    @UseGuards(RolesGuard)
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async updateMedicalInfo(
        @Request() req,
        @Param('userId') userId: string,
        @Body() dto: UpdateMedicalInfoDto
    ) {
        return this.medicalService.updateMedicalInfo(req.user.id, userId, dto);
    }

    /**
     * Update own emergency contact
     */
    @Patch('me/emergency')
    async updateMyEmergencyContact(
        @Request() req,
        @Body() dto: UpdateEmergencyContactDto
    ) {
        return this.medicalService.updateEmergencyContact(req.user.id, req.user.id, dto);
    }

    /**
     * Update emergency contact for a specific user (ANO/Admin only)
     */
    @Patch('user/:userId/emergency')
    @UseGuards(RolesGuard)
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async updateEmergencyContact(
        @Request() req,
        @Param('userId') userId: string,
        @Body() dto: UpdateEmergencyContactDto
    ) {
        return this.medicalService.updateEmergencyContact(req.user.id, userId, dto);
    }

    /**
     * Update own blood group
     */
    @Patch('me/blood-group')
    async updateMyBloodGroup(
        @Request() req,
        @Body('bloodGroup') bloodGroup: string
    ) {
        return this.medicalService.updateBloodGroup(req.user.id, req.user.id, bloodGroup);
    }

    /**
     * Get emergency contacts list (ANO/Admin only)
     * Used during camps for quick access
     */
    @Get('emergency-contacts')
    @UseGuards(RolesGuard)
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async getEmergencyContacts(
        @Request() req,
        @Query('userIds') userIds?: string
    ) {
        const userIdArray = userIds ? userIds.split(',') : undefined;
        return this.medicalService.getEmergencyContacts(req.user.id, userIdArray);
    }

    /**
     * Get medical alerts summary (ANO/Admin only)
     * Shows cadets with allergies or medical conditions
     */
    @Get('alerts')
    @UseGuards(RolesGuard)
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async getMedicalAlerts(@Request() req) {
        return this.medicalService.getMedicalAlerts(req.user.id);
    }
}
