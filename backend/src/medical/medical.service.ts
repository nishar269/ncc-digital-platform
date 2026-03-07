import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma';
import { UserRole } from '@prisma/client';
import {
    UpdateMedicalInfoDto,
    UpdateEmergencyContactDto,
    MedicalEmergencyResponseDto,
} from './dto';

@Injectable()
export class MedicalService {
    constructor(private prisma: PrismaService) { }

    /**
     * Get medical and emergency info for a user
     * Restricted: Only the user themselves, ANO, or Admin can view
     */
    async getMedicalInfo(
        requesterId: string,
        targetUserId: string
    ): Promise<MedicalEmergencyResponseDto> {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true },
        });

        if (!requester) {
            throw new NotFoundException('Requester not found');
        }

        // Check permissions
        const canAccess =
            requesterId === targetUserId ||
            requester.role === UserRole.ANO ||
            requester.role === UserRole.SUPER_ADMIN;

        if (!canAccess) {
            throw new ForbiddenException('You do not have permission to view this medical information');
        }

        const user = await this.prisma.user.findUnique({
            where: { id: targetUserId },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                regimentalNumber: true,
                bloodGroup: true,
                profileImage: true,
                cadetProfile: {
                    select: {
                        emergencyName: true,
                        emergencyRelation: true,
                        emergencyPhone: true,
                        emergencyPhone2: true,
                        allergies: true,
                        medicalConditions: true,
                        medications: true,
                        doctorContact: true,
                        healthInsurance: true,
                    },
                },
            },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        return {
            userId: user.id,
            firstName: user.firstName || undefined,
            lastName: user.lastName || undefined,
            regimentalNumber: user.regimentalNumber || undefined,
            profileImage: user.profileImage || undefined,
            bloodGroup: user.bloodGroup || undefined,
            emergencyName: user.cadetProfile?.emergencyName || undefined,
            emergencyRelation: user.cadetProfile?.emergencyRelation || undefined,
            emergencyPhone: user.cadetProfile?.emergencyPhone || undefined,
            emergencyPhone2: user.cadetProfile?.emergencyPhone2 || undefined,
            allergies: user.cadetProfile?.allergies || undefined,
            medicalConditions: user.cadetProfile?.medicalConditions || undefined,
            medications: user.cadetProfile?.medications || undefined,
            doctorContact: user.cadetProfile?.doctorContact || undefined,
            healthInsurance: user.cadetProfile?.healthInsurance || undefined,
        };
    }

    /**
     * Update medical info
     * Only the user themselves or Admin can update
     */
    async updateMedicalInfo(
        requesterId: string,
        targetUserId: string,
        dto: UpdateMedicalInfoDto
    ): Promise<MedicalEmergencyResponseDto> {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true },
        });

        if (!requester) {
            throw new NotFoundException('Requester not found');
        }

        // Check permissions
        const canUpdate =
            requesterId === targetUserId ||
            requester.role === UserRole.ANO ||
            requester.role === UserRole.SUPER_ADMIN;

        if (!canUpdate) {
            throw new ForbiddenException('You do not have permission to update this medical information');
        }

        // Ensure user exists
        const user = await this.prisma.user.findUnique({
            where: { id: targetUserId },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        // Update or create cadet profile with medical info
        await this.prisma.cadetProfile.upsert({
            where: { userId: targetUserId },
            create: {
                userId: targetUserId,
                allergies: dto.allergies,
                medicalConditions: dto.medicalConditions,
                medications: dto.medications,
                doctorContact: dto.doctorContact,
                healthInsurance: dto.healthInsurance,
            },
            update: {
                ...(dto.allergies !== undefined && { allergies: dto.allergies }),
                ...(dto.medicalConditions !== undefined && { medicalConditions: dto.medicalConditions }),
                ...(dto.medications !== undefined && { medications: dto.medications }),
                ...(dto.doctorContact !== undefined && { doctorContact: dto.doctorContact }),
                ...(dto.healthInsurance !== undefined && { healthInsurance: dto.healthInsurance }),
            },
        });

        // Log audit
        await this.logAudit(requesterId, 'UPDATE_MEDICAL_INFO', 'USER', targetUserId, dto);

        return this.getMedicalInfo(requesterId, targetUserId);
    }

    /**
     * Update emergency contact info
     */
    async updateEmergencyContact(
        requesterId: string,
        targetUserId: string,
        dto: UpdateEmergencyContactDto
    ): Promise<MedicalEmergencyResponseDto> {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true },
        });

        if (!requester) {
            throw new NotFoundException('Requester not found');
        }

        // Check permissions
        const canUpdate =
            requesterId === targetUserId ||
            requester.role === UserRole.ANO ||
            requester.role === UserRole.SUPER_ADMIN;

        if (!canUpdate) {
            throw new ForbiddenException('You do not have permission to update emergency contact');
        }

        // Ensure user exists
        const user = await this.prisma.user.findUnique({
            where: { id: targetUserId },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        // Update or create cadet profile with emergency contact
        await this.prisma.cadetProfile.upsert({
            where: { userId: targetUserId },
            create: {
                userId: targetUserId,
                emergencyName: dto.emergencyName,
                emergencyRelation: dto.emergencyRelation,
                emergencyPhone: dto.emergencyPhone,
                emergencyPhone2: dto.emergencyPhone2,
            },
            update: {
                ...(dto.emergencyName !== undefined && { emergencyName: dto.emergencyName }),
                ...(dto.emergencyRelation !== undefined && { emergencyRelation: dto.emergencyRelation }),
                ...(dto.emergencyPhone !== undefined && { emergencyPhone: dto.emergencyPhone }),
                ...(dto.emergencyPhone2 !== undefined && { emergencyPhone2: dto.emergencyPhone2 }),
            },
        });

        // Log audit
        await this.logAudit(requesterId, 'UPDATE_EMERGENCY_CONTACT', 'USER', targetUserId, dto);

        return this.getMedicalInfo(requesterId, targetUserId);
    }

    /**
     * Update blood group (from User model)
     */
    async updateBloodGroup(
        requesterId: string,
        targetUserId: string,
        bloodGroup: string
    ): Promise<MedicalEmergencyResponseDto> {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true },
        });

        if (!requester) {
            throw new NotFoundException('Requester not found');
        }

        // Check permissions
        const canUpdate =
            requesterId === targetUserId ||
            requester.role === UserRole.ANO ||
            requester.role === UserRole.SUPER_ADMIN;

        if (!canUpdate) {
            throw new ForbiddenException('You do not have permission to update blood group');
        }

        await this.prisma.user.update({
            where: { id: targetUserId },
            data: { bloodGroup },
        });

        // Log audit
        await this.logAudit(requesterId, 'UPDATE_BLOOD_GROUP', 'USER', targetUserId, { bloodGroup });

        return this.getMedicalInfo(requesterId, targetUserId);
    }

    /**
     * Get emergency contacts for camp/activity (accessible by ANO for all cadets in their unit)
     * Used during camps for quick access to emergency information
     */
    async getEmergencyContacts(
        requesterId: string,
        userIds?: string[]
    ): Promise<MedicalEmergencyResponseDto[]> {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true, unitId: true },
        });

        if (!requester) {
            throw new NotFoundException('Requester not found');
        }

        // Only ANO and Admin can get multiple emergency contacts
        if (requester.role !== UserRole.ANO && requester.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can access emergency contacts list');
        }

        const where: any = { isActive: true };

        if (userIds && userIds.length > 0) {
            where.id = { in: userIds };
        } else if (requester.role === UserRole.ANO && requester.unitId) {
            // ANO can only see cadets in their unit
            where.unitId = requester.unitId;
        }

        const users = await this.prisma.user.findMany({
            where,
            select: {
                id: true,
                firstName: true,
                lastName: true,
                regimentalNumber: true,
                bloodGroup: true,
                profileImage: true,
                cadetProfile: {
                    select: {
                        emergencyName: true,
                        emergencyRelation: true,
                        emergencyPhone: true,
                        emergencyPhone2: true,
                        allergies: true,
                        medicalConditions: true,
                    },
                },
            },
            orderBy: { lastName: 'asc' },
        });

        return users.map(user => ({
            userId: user.id,
            firstName: user.firstName || undefined,
            lastName: user.lastName || undefined,
            regimentalNumber: user.regimentalNumber || undefined,
            profileImage: user.profileImage || undefined,
            bloodGroup: user.bloodGroup || undefined,
            emergencyName: user.cadetProfile?.emergencyName || undefined,
            emergencyRelation: user.cadetProfile?.emergencyRelation || undefined,
            emergencyPhone: user.cadetProfile?.emergencyPhone || undefined,
            emergencyPhone2: user.cadetProfile?.emergencyPhone2 || undefined,
            allergies: user.cadetProfile?.allergies || undefined,
            medicalConditions: user.cadetProfile?.medicalConditions || undefined,
        }));
    }

    /**
     * Get medical alerts summary (cadets with allergies/conditions)
     * Used by ANO during camps
     */
    async getMedicalAlerts(requesterId: string): Promise<{
        totalWithAllergies: number;
        totalWithConditions: number;
        cadetsWithAlerts: MedicalEmergencyResponseDto[];
    }> {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true, unitId: true },
        });

        if (!requester) {
            throw new NotFoundException('Requester not found');
        }

        if (requester.role !== UserRole.ANO && requester.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can view medical alerts');
        }

        const where: any = {
            user: { isActive: true },
            OR: [
                { allergies: { not: null } },
                { medicalConditions: { not: null } },
            ],
        };

        if (requester.role === UserRole.ANO && requester.unitId) {
            where.user.unitId = requester.unitId;
        }

        const profiles = await this.prisma.cadetProfile.findMany({
            where,
            include: {
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        regimentalNumber: true,
                        bloodGroup: true,
                        profileImage: true,
                    },
                },
            },
        });

        const cadetsWithAlerts: MedicalEmergencyResponseDto[] = profiles.map(p => ({
            userId: p.user.id,
            firstName: p.user.firstName || undefined,
            lastName: p.user.lastName || undefined,
            regimentalNumber: p.user.regimentalNumber || undefined,
            profileImage: p.user.profileImage || undefined,
            bloodGroup: p.user.bloodGroup || undefined,
            allergies: p.allergies || undefined,
            medicalConditions: p.medicalConditions || undefined,
            emergencyName: p.emergencyName || undefined,
            emergencyPhone: p.emergencyPhone || undefined,
        }));

        return {
            totalWithAllergies: profiles.filter(p => p.allergies).length,
            totalWithConditions: profiles.filter(p => p.medicalConditions).length,
            cadetsWithAlerts,
        };
    }

    private async logAudit(
        userId: string,
        action: string,
        entityType: string,
        entityId: string,
        data?: any
    ) {
        await this.prisma.auditLog.create({
            data: {
                userId,
                action,
                entityType,
                entityId,
                newData: data,
            },
        });
    }
}
