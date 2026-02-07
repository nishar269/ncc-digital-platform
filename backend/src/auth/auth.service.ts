import {
    Injectable,
    UnauthorizedException,
    ConflictException,
    BadRequestException,
    NotFoundException,
    Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma';
import {
    RegisterDto,
    LoginDto,
    VerifyOtpDto,
    RefreshTokenDto,
} from './dto';
import { UserRole } from '@prisma/client';
import { EmailService, SmsService } from '../common';

@Injectable()
export class AuthService {
    private readonly logger = new Logger(AuthService.name);

    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
        private configService: ConfigService,
        private emailService: EmailService,
        private smsService: SmsService,
    ) { }

    // Generate tokens
    private async generateTokens(userId: string, role: UserRole) {
        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(
                { sub: userId, role },
                {
                    secret: this.configService.get('JWT_SECRET'),
                    expiresIn: '15m',
                },
            ),
            this.jwtService.signAsync(
                { sub: userId, role },
                {
                    secret: this.configService.get('JWT_REFRESH_SECRET'),
                    expiresIn: '7d',
                },
            ),
        ]);

        return { accessToken, refreshToken };
    }

    // Generate OTP
    private generateOtp(): string {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    // Register
    async register(dto: RegisterDto) {
        // Check if user already exists
        const existingUser = await this.prisma.user.findFirst({
            where: {
                OR: [
                    { regimentalNumber: dto.regimentalNumber },
                    { email: dto.email },
                ],
            },
        });

        if (existingUser) {
            if (existingUser.regimentalNumber === dto.regimentalNumber) {
                throw new ConflictException('Regimental number already registered');
            }
            throw new ConflictException('Email already registered');
        }

        // Hash password
        const passwordHash = await bcrypt.hash(dto.password, 10);

        // Create user - auto-verified (no OTP required)
        const user = await this.prisma.user.create({
            data: {
                regimentalNumber: dto.regimentalNumber,
                email: dto.email,
                phone: dto.phone,
                passwordHash,
                firstName: dto.firstName,
                lastName: dto.lastName,
                role: dto.role || UserRole.JUNIOR_CADET,
                unitId: dto.unitId,
                collegeId: dto.collegeId,
                isVerified: true, // Auto-verified - no OTP needed
            },
        });

        // Generate tokens for immediate login
        const tokens = await this.generateTokens(user.id, user.role);

        // Save refresh token
        await this.prisma.user.update({
            where: { id: user.id },
            data: { refreshToken: tokens.refreshToken },
        });

        this.logger.log(`User registered and auto-verified: ${dto.regimentalNumber}`);

        return {
            message: 'Registration successful!',
            user: this.sanitizeUser(user),
            ...tokens,
        };
    }



    // Verify OTP
    async verifyOtp(dto: VerifyOtpDto) {
        const user = await this.prisma.user.findUnique({
            where: { regimentalNumber: dto.regimentalNumber },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        // Find valid OTP
        const otp = await this.prisma.otp.findFirst({
            where: {
                identifier: dto.regimentalNumber,
                type: 'REGISTRATION',
                code: dto.otp,
                isUsed: false,
                expiresAt: { gt: new Date() },
            },
        });

        if (!otp) {
            throw new BadRequestException('Invalid or expired OTP');
        }

        // Mark OTP as used
        await this.prisma.otp.update({
            where: { id: otp.id },
            data: { isUsed: true },
        });

        // Verify user
        await this.prisma.user.update({
            where: { id: user.id },
            data: { isVerified: true },
        });

        // Generate tokens
        const tokens = await this.generateTokens(user.id, user.role);

        // Save refresh token
        await this.prisma.user.update({
            where: { id: user.id },
            data: { refreshToken: tokens.refreshToken },
        });

        return {
            user: this.sanitizeUser(user),
            ...tokens,
        };
    }

    // Resend OTP
    async resendOtp(regimentalNumber: string) {
        const user = await this.prisma.user.findUnique({
            where: { regimentalNumber },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        if (user.isVerified) {
            throw new BadRequestException('User is already verified');
        }

        // Invalidate old OTPs
        await this.prisma.otp.updateMany({
            where: {
                identifier: regimentalNumber,
                type: 'REGISTRATION',
                isUsed: false,
            },
            data: { isUsed: true },
        });

        // Generate new OTP
        const otp = this.generateOtp();
        await this.prisma.otp.create({
            data: {
                identifier: regimentalNumber,
                code: otp,
                type: 'REGISTRATION',
                expiresAt: new Date(Date.now() + 10 * 60 * 1000),
            },
        });

        // Send OTP via email and SMS
        try {
            await this.emailService.sendOtpEmail(
                user.email,
                `${user.firstName} ${user.lastName}`,
                otp
            );
        } catch (error) {
            this.logger.error(`Failed to send email OTP: ${error.message}`);
        }

        // Send SMS (SMS ONLY mode)
        if (user.phone) {
            await this.smsService.sendOtp(user.phone, otp);
            this.logger.log(`OTP resent via SMS to ${user.phone}`);
        } else {
            this.logger.warn(`No phone number for ${user.regimentalNumber}`);
        }

        return { message: 'OTP sent successfully' };
    }

    // Login
    async login(dto: LoginDto) {
        const user = await this.prisma.user.findUnique({
            where: { regimentalNumber: dto.regimentalNumber },
        });

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        if (!user.isActive) {
            throw new UnauthorizedException('Account is deactivated');
        }

        // Note: isVerified check removed - users are auto-verified on registration

        // Check password
        const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Generate tokens
        const tokens = await this.generateTokens(user.id, user.role);

        // Update refresh token and last login
        await this.prisma.user.update({
            where: { id: user.id },
            data: {
                refreshToken: tokens.refreshToken,
                lastLoginAt: new Date(),
            },
        });

        return {
            user: this.sanitizeUser(user),
            ...tokens,
        };
    }

    // Refresh tokens
    async refreshTokens(dto: RefreshTokenDto) {
        try {
            const payload = await this.jwtService.verifyAsync(dto.refreshToken, {
                secret: this.configService.get('JWT_REFRESH_SECRET'),
            });

            const user = await this.prisma.user.findUnique({
                where: { id: payload.sub },
            });

            if (!user || user.refreshToken !== dto.refreshToken) {
                throw new UnauthorizedException('Invalid refresh token');
            }

            const tokens = await this.generateTokens(user.id, user.role);

            await this.prisma.user.update({
                where: { id: user.id },
                data: { refreshToken: tokens.refreshToken },
            });

            return tokens;
        } catch {
            throw new UnauthorizedException('Invalid refresh token');
        }
    }

    // Logout
    async logout(userId: string) {
        await this.prisma.user.update({
            where: { id: userId },
            data: { refreshToken: null },
        });

        return { message: 'Logged out successfully' };
    }

    // Get current user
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

        return this.sanitizeUser(user);
    }

    // Helper to remove sensitive fields
    private sanitizeUser(user: any) {
        const { passwordHash, refreshToken, ...sanitized } = user;
        return sanitized;
    }
}
