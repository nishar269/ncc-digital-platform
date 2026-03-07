import {
    Injectable,
    NotFoundException,
    Logger,
    BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma';
import { RegisterDto } from './dto';
import { UserRole } from '@prisma/client';
import { createClerkClient } from '@clerk/backend';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
    private readonly logger = new Logger(AuthService.name);
    private clerkClient;

    constructor(
        private prisma: PrismaService,
        private configService: ConfigService,
    ) {
        this.clerkClient = createClerkClient({
            secretKey: this.configService.get('CLERK_SECRET_KEY')
        });
    }

    async syncAndGetUser(clerkId: string) {
        try {
            let user = await this.prisma.user.findUnique({
            where: { clerkId },
            include: {
                unit: true,
                college: true,
                cadetProfile: true,
            },
        });

        if (!user) {
            // First time login - fetch basic details from Clerk and create a partial user
            const clerkUser = await this.clerkClient.users.getUser(clerkId);
            
            const emailObj = clerkUser.emailAddresses[0];
            const email = emailObj ? emailObj.emailAddress : null;
            
            const phoneObj = clerkUser.phoneNumbers[0];
            const phone = phoneObj ? phoneObj.phoneNumber : null;

            // Check if user already exists by email to prevent unique constraint errors
            if (email) {
                user = await this.prisma.user.findUnique({
                    where: { email },
                    include: {
                        unit: true,
                        college: true,
                        cadetProfile: true,
                    },
                });

                if (user) {
                    // Update existing user with Clerk ID
                    user = await this.prisma.user.update({
                        where: { id: user.id },
                        data: {
                            clerkId,
                            lastLoginAt: new Date(),
                            isVerified: true,
                        },
                        include: {
                            unit: true,
                            college: true,
                            cadetProfile: true,
                        },
                    });
                    this.logger.log(`Linked existing user ${email} to Clerk account ${clerkId}`);
                    return { user: this.sanitizeUser(user) };
                }
            }
            
            // Note: We leave regimentalNumber empty until they complete their profile
            user = await this.prisma.user.create({
                data: {
                    clerkId,
                    email: email || null,
                    phone: phone || null,
                    firstName: clerkUser.firstName || '',
                    lastName: clerkUser.lastName || '',
                    role: UserRole.JUNIOR_CADET,
                    isVerified: true,
                    isActive: true,
                    lastLoginAt: new Date(),
                },
                include: {
                    unit: true,
                    college: true,
                    cadetProfile: true,
                },
            });
            this.logger.log(`Created new synced user from Clerk: ${clerkId}`);
        } else {
            // Update last login
            await this.prisma.user.update({
                where: { id: user.id },
                data: { lastLoginAt: new Date() }
            });
        }

        return { user: this.sanitizeUser(user) };
        } catch (error) {
            this.logger.error(`Failed to sync user ${clerkId}:`, error);
            throw new BadRequestException(`Sync failed: ${error.message}`);
        }
    }

    async completeProfile(clerkId: string, dto: RegisterDto) {
        const user = await this.prisma.user.findUnique({
            where: { clerkId }
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        if (user.regimentalNumber) {
            throw new BadRequestException('Profile already completed');
        }

        // Validate unique regimental number
        if (!dto.regimentalNumber) {
             throw new BadRequestException('Regimental number is required');
        }
        
        const existingReg = await this.prisma.user.findUnique({
            where: { regimentalNumber: dto.regimentalNumber }
        });

        if (existingReg && existingReg.id !== user.id) {
            throw new BadRequestException('Regimental number is already registered to another account');
        }

        const updatedUser = await this.prisma.user.update({
            where: { id: user.id },
            data: {
                regimentalNumber: dto.regimentalNumber,
                firstName: dto.firstName || user.firstName,
                lastName: dto.lastName || user.lastName,
                role: dto.role || user.role,
                unitId: dto.unitId,
                collegeId: dto.collegeId,
            },
            include: {
                unit: true,
                college: true,
                cadetProfile: true,
            },
        });

        return { user: this.sanitizeUser(updatedUser) };
    }

    private sanitizeUser(user: any) {
        const { passwordHash, refreshToken, ...sanitized } = user;
        return sanitized;
    }
}
