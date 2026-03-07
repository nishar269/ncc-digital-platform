import {
    Controller,
    Get,
    Put,
    Body,
    Param,
    Query,
    UseGuards,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { ClerkAuthGuard, RolesGuard } from '../auth/guards';
import { CurrentUser, Roles } from '../auth/decorators';
import { UserRole, Wing } from '@prisma/client';
import {
    UpdateUserRoleDto,
    UpdateUserStatusDto,
    BulkUpdateUsersDto,
    AdminUpdateUserDto,
} from './dto';

@Controller('admin')
@UseGuards(ClerkAuthGuard, RolesGuard)
export class AdminController {
    constructor(private adminService: AdminService) { }

    /**
     * Get all users/cadets
     * GET /admin/users
     */
    @Get('users')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async getUsers(
        @CurrentUser('id') requesterId: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
        @Query('search') search?: string,
        @Query('role') role?: UserRole,
        @Query('wing') wing?: Wing,
        @Query('unitId') unitId?: string,
        @Query('collegeId') collegeId?: string,
        @Query('isActive') isActive?: string,
    ) {
        return this.adminService.getUsers(requesterId, {
            page: page ? parseInt(page) : undefined,
            limit: limit ? parseInt(limit) : undefined,
            search,
            role,
            wing,
            unitId,
            collegeId,
            isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
        });
    }

    /**
     * Get user by ID
     * GET /admin/users/:id
     */
    @Get('users/:id')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async getUserById(
        @CurrentUser('id') requesterId: string,
        @Param('id') userId: string,
    ) {
        return this.adminService.getUserById(requesterId, userId);
    }

    /**
     * Update user (Admin)
     * PUT /admin/users/:id
     */
    @Put('users/:id')
    @Roles(UserRole.SUPER_ADMIN)
    async updateUser(
        @CurrentUser('id') requesterId: string,
        @Param('id') userId: string,
        @Body() dto: AdminUpdateUserDto,
    ) {
        return this.adminService.updateUser(requesterId, userId, dto);
    }

    /**
     * Update user role
     * PUT /admin/users/:id/role
     */
    @Put('users/:id/role')
    @Roles(UserRole.SUPER_ADMIN)
    async updateUserRole(
        @CurrentUser('id') requesterId: string,
        @Param('id') userId: string,
        @Body() dto: UpdateUserRoleDto,
    ) {
        return this.adminService.updateUserRole(requesterId, userId, dto);
    }

    /**
     * Update user status (activate/deactivate)
     * PUT /admin/users/:id/status
     */
    @Put('users/:id/status')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async updateUserStatus(
        @CurrentUser('id') requesterId: string,
        @Param('id') userId: string,
        @Body() dto: UpdateUserStatusDto,
    ) {
        return this.adminService.updateUserStatus(requesterId, userId, dto);
    }

    /**
     * Bulk update users
     * PUT /admin/users/bulk
     */
    @Put('users/bulk')
    @Roles(UserRole.SUPER_ADMIN)
    async bulkUpdateUsers(
        @CurrentUser('id') requesterId: string,
        @Body() dto: BulkUpdateUsersDto,
    ) {
        return this.adminService.bulkUpdateUsers(requesterId, dto);
    }

    /**
     * Get dashboard statistics
     * GET /admin/stats
     */
    @Get('stats')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async getDashboardStats(@CurrentUser('id') requesterId: string) {
        return this.adminService.getDashboardStats(requesterId);
    }

    /**
     * Get units list
     * GET /admin/units
     */
    @Get('units')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async getUnits() {
        return this.adminService.getUnits();
    }

    /**
     * Get colleges list
     * GET /admin/colleges
     */
    @Get('colleges')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async getColleges() {
        return this.adminService.getColleges();
    }
}
