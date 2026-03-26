import {
    Injectable,
    NotFoundException,
    Logger,
    BadRequestException,
    UnauthorizedException,
    ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma';
import { RegisterDto, LoginDto } from './dto';
import { UserRole } from '@prisma/client';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class AuthService {
    private readonly logger = new Logger(AuthService.name);
    private jwtSecret: string;

    constructor(
        private prisma: PrismaService,
        private configService: ConfigService,
    ) {
        this.jwtSecret = this.configService.get('JWT_SECRET') || 'fallback-secret-key';
    }

    private generateToken(user: { id: string; role: string }): string {
        return jwt.sign(
            { sub: user.id, role: user.role },
            this.jwtSecret,
            { expiresIn: '7d' }
        );
    }

    async register(dto: { firstName: string; lastName: string; email: string; password: string }) {
        try {
            // Check if email already exists
            const existingUser = await this.prisma.user.findUnique({
                where: { email: dto.email },
            });

            if (existingUser) {
                throw new ConflictException('An account with this email already exists');
            }

            // Hash the password
            const passwordHash = await bcrypt.hash(dto.password, 12);

            // Create the user
            const user = await this.prisma.user.create({
                data: {
                    email: dto.email,
                    firstName: dto.firstName,
                    lastName: dto.lastName,
                    passwordHash,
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

            const token = this.generateToken(user);

            this.logger.log(`New user registered: ${dto.email}`);
            return { user: this.sanitizeUser(user), token };
        } catch (error) {
            if (error instanceof ConflictException) throw error;
            this.logger.error(`Registration failed: ${error.message}`);
            throw new BadRequestException(`Registration failed: ${error.message}`);
        }
    }

    async login(dto: { email: string; password: string }) {
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email },
            include: {
                unit: true,
                college: true,
                cadetProfile: true,
            },
        });

        if (!user) {
            throw new UnauthorizedException('Invalid email or password');
        }

        if (!user.passwordHash) {
            throw new UnauthorizedException('Please set a password for your account or contact admin');
        }

        if (!user.isActive) {
            throw new UnauthorizedException('Your account has been deactivated');
        }

        const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid email or password');
        }

        // Update last login
        await this.prisma.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
        });

        const token = this.generateToken(user);

        this.logger.log(`User logged in: ${dto.email}`);
        return { user: this.sanitizeUser(user), token };
    }

    async getCurrentUser(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                unit: true,
                college: true,
                cadetProfile: true,
            },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        // Update last login
        await this.prisma.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
        });

        return { user: this.sanitizeUser(user) };
    }

    async syncAndGetUser(clerkId: string) {
        // Kept for backward compatibility — now just retrieves by userId
        return this.getCurrentUser(clerkId);
    }

    async completeProfile(userId: string, dto: RegisterDto) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId }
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
