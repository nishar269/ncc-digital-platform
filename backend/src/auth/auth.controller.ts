import { Controller, Get, UseGuards, Req, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ClerkAuthGuard } from './guards/clerk-auth.guard';
import { RegisterDto, LoginDto } from './dto';

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    // Public endpoints - no auth guard
    @Post('login')
    login(@Body() dto: LoginDto) {
        return this.authService.login(dto);
    }

    @Post('register')
    register(@Body() dto: { firstName: string; lastName: string; email: string; password: string }) {
        return this.authService.register(dto);
    }

    // Protected endpoints
    @Get('me')
    @UseGuards(ClerkAuthGuard)
    getCurrentUser(@Req() request: any) {
        return this.authService.getCurrentUser(request.userId);
    }

    @Post('complete-profile')
    @UseGuards(ClerkAuthGuard)
    completeProfile(@Req() request: any, @Body() dto: RegisterDto) {
        return this.authService.completeProfile(request.userId, dto);
    }
}
