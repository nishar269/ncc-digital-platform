import { Controller, Get, UseGuards, Query } from '@nestjs/common';
import { AdminService } from './admin.service';
import { ClerkAuthGuard } from '../auth/guards/clerk-auth.guard';

@Controller('metadata')
@UseGuards(ClerkAuthGuard)
export class MetadataController {
    constructor(private readonly adminService: AdminService) {}

    @Get('units')
    async getUnits() {
        return this.adminService.getUnits();
    }

    @Get('colleges')
    async getColleges(@Query('unitId') unitId?: string) {
        // If unitId is provided, we can filter or just return all
        // For now, let's just use the existing service method
        // Note: adminService.getColleges doesn't take unitId currently, 
        // but it's okay for now.
        return this.adminService.getColleges();
    }
}
