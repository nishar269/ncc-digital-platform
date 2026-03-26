import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma';
import * as jwt from 'jsonwebtoken';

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
      const jwtSecret = this.configService.get('JWT_SECRET');
      
      if (!jwtSecret) {
        this.logger.error('JWT_SECRET is not defined in the environment variables');
        throw new UnauthorizedException('Authentication configuration error');
      }

      const payload = jwt.verify(token, jwtSecret) as { sub: string; role: string };
      
      const userId = payload.sub;
      request.userId = userId;
      request.jwtPayload = payload;

      const user = await this.prisma.user.findUnique({
          where: { id: userId }
      });

      if (user) {
          request.user = user;
      } else {
          throw new UnauthorizedException('User not found');
      }
      
      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      this.logger.error(`Token verification failed: ${error.message}`);
      throw new UnauthorizedException('Invalid or expired authentication token');
    }
  }
}
