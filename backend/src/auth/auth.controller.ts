import { Controller, Get, UseGuards, Req, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ClerkAuthGuard } from './guards/clerk-auth.guard';
import { RegisterDto } from './dto';

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    @Get('me')
    @UseGuards(ClerkAuthGuard)
    getCurrentUser(@Req() request: any) {
        return this.authService.syncAndGetUser(request.clerkId);
    }

    @Post('complete-profile')
    @UseGuards(ClerkAuthGuard)
    completeProfile(@Req() request: any, @Body() dto: RegisterDto) {
        return this.authService.completeProfile(request.clerkId, dto);
    }
}
