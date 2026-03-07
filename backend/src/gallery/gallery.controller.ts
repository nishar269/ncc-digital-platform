import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
} from '@nestjs/common';
import { GalleryService } from './gallery.service';
import { ClerkAuthGuard, RolesGuard } from '../auth/guards';
import { CurrentUser, Roles } from '../auth/decorators';
import { UserRole } from '@prisma/client';
import {
    CreateGalleryImageDto,
    UpdateGalleryImageDto,
} from './dto';

@Controller('gallery')
@UseGuards(ClerkAuthGuard, RolesGuard)
export class GalleryController {
    constructor(private galleryService: GalleryService) { }

    /**
     * Create a new gallery image
     * POST /gallery
     */
    @Post()
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async createImage(
        @CurrentUser('id') uploaderId: string,
        @Body() dto: CreateGalleryImageDto,
    ) {
        return this.galleryService.createImage(uploaderId, dto);
    }

    /**
     * Get all gallery images
     * GET /gallery
     */
    @Get()
    async getImages(
        @Query('category') category?: string,
        @Query('isHomepage') isHomepage?: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
    ) {
        return this.galleryService.getImages({
            category,
            isHomepage: isHomepage === 'true',
            page: page ? parseInt(page) : undefined,
            limit: limit ? parseInt(limit) : undefined,
        });
    }

    /**
     * Get homepage images (for slider)
     * GET /gallery/homepage
     */
    @Get('homepage')
    async getHomepageImages() {
        return this.galleryService.getHomepageImages();
    }

    /**
     * Get gallery categories
     * GET /gallery/categories
     */
    @Get('categories')
    async getCategories() {
        return this.galleryService.getCategories();
    }

    /**
     * Get images by category
     * GET /gallery/category/:category
     */
    @Get('category/:category')
    async getImagesByCategory(
        @Param('category') category: string,
        @Query('limit') limit?: string,
    ) {
        return this.galleryService.getImagesByCategory(
            category,
            limit ? parseInt(limit) : undefined
        );
    }

    /**
     * Get a single gallery image
     * GET /gallery/:id
     */
    @Get(':id')
    async getImageById(@Param('id') imageId: string) {
        return this.galleryService.getImageById(imageId);
    }

    /**
     * Update a gallery image
     * PUT /gallery/:id
     */
    @Put(':id')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async updateImage(
        @CurrentUser('id') requesterId: string,
        @Param('id') imageId: string,
        @Body() dto: UpdateGalleryImageDto,
    ) {
        return this.galleryService.updateImage(requesterId, imageId, dto);
    }

    /**
     * Toggle homepage visibility
     * PUT /gallery/:id/toggle-homepage
     */
    @Put(':id/toggle-homepage')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async toggleHomepage(
        @CurrentUser('id') requesterId: string,
        @Param('id') imageId: string,
    ) {
        return this.galleryService.toggleHomepage(requesterId, imageId);
    }

    /**
     * Reorder gallery images
     * PUT /gallery/reorder
     */
    @Put('reorder')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async reorderImages(
        @CurrentUser('id') requesterId: string,
        @Body('imageIds') imageIds: string[],
    ) {
        return this.galleryService.reorderImages(requesterId, imageIds);
    }

    /**
     * Delete a gallery image
     * DELETE /gallery/:id
     */
    @Delete(':id')
    @Roles(UserRole.ANO, UserRole.SUPER_ADMIN)
    async deleteImage(
        @CurrentUser('id') requesterId: string,
        @Param('id') imageId: string,
    ) {
        return this.galleryService.deleteImage(requesterId, imageId);
    }
}
