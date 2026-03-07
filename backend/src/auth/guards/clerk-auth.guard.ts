import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, Logger } from '@nestjs/common';
import { verifyToken } from '@clerk/backend';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma';

@Injectable()
export class ClerkAuthGuard implements CanActivate {
  private readonly logger = new Logger(ClerkAuthGuard.name);

  constructor(
      private configService: ConfigService,
      private prisma: PrismaService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = request.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      throw new UnauthorizedException('Missing authentication token');
    }

    try {
      const secretKey = this.configService.get('CLERK_SECRET_KEY');
      
      if (!secretKey) {
        this.logger.error('CLERK_SECRET_KEY is not defined in the environment variables');
        throw new UnauthorizedException('Authentication configuration error');
      }

      const payload = await verifyToken(token, { secretKey });
      
      const clerkId = payload.sub;
      request.clerkId = clerkId;
      request.jwtPayload = payload;

      const user = await this.prisma.user.findUnique({
          where: { clerkId }
      });

      if (user) {
          request.user = user;
      }
      
      return true;
    } catch (error) {
      this.logger.error(`Token verification failed: ${error.message}`);
      throw new UnauthorizedException('Invalid or expired authentication token');
    }
  }
}
