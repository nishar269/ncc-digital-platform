import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma';
import { UserRole } from '@prisma/client';
import {
    CreateGalleryImageDto,
    UpdateGalleryImageDto,
    GalleryQueryDto,
} from './dto';

@Injectable()
export class GalleryService {
    constructor(private prisma: PrismaService) { }

    /**
     * Create a new gallery image (ANO/Admin only)
     */
    async createImage(uploaderId: string, dto: CreateGalleryImageDto) {
        const uploader = await this.prisma.user.findUnique({
            where: { id: uploaderId },
            select: { role: true },
        });

        if (!uploader) {
            throw new NotFoundException('User not found');
        }

        if (uploader.role !== UserRole.ANO && uploader.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can add gallery images');
        }

        const image = await this.prisma.galleryImage.create({
            data: {
                title: dto.title,
                description: dto.description,
                imagePath: dto.imagePath,
                category: dto.category,
                isHomepage: dto.isHomepage || false,
                sortOrder: dto.sortOrder || 0,
                uploadedBy: uploaderId,
            },
        });

        return image;
    }

    /**
     * Get all gallery images with filtering
     */
    async getImages(query: GalleryQueryDto) {
        const page = query.page || 1;
        const limit = Math.min(query.limit || 20, 100);
        const skip = (page - 1) * limit;

        const where: any = {};

        if (query.category) {
            where.category = query.category;
        }

        if (query.isHomepage !== undefined) {
            where.isHomepage = query.isHomepage;
        }

        const [images, total] = await Promise.all([
            this.prisma.galleryImage.findMany({
                where,
                skip,
                take: limit,
                orderBy: [
                    { sortOrder: 'asc' },
                    { createdAt: 'desc' },
                ],
            }),
            this.prisma.galleryImage.count({ where }),
        ]);

        return {
            data: images,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * Get homepage images (for slider)
     */
    async getHomepageImages() {
        return this.prisma.galleryImage.findMany({
            where: { isHomepage: true },
            orderBy: { sortOrder: 'asc' },
            take: 10,
        });
    }

    /**
     * Get images by category
     */
    async getImagesByCategory(category: string, limit: number = 20) {
        return this.prisma.galleryImage.findMany({
            where: { category },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }

    /**
     * Get a single gallery image
     */
    async getImageById(imageId: string) {
        const image = await this.prisma.galleryImage.findUnique({
            where: { id: imageId },
        });

        if (!image) {
            throw new NotFoundException('Image not found');
        }

        // Get uploader info
        const uploader = await this.prisma.user.findUnique({
            where: { id: image.uploadedBy },
            select: {
                id: true,
                firstName: true,
                lastName: true,
            },
        });

        return {
            ...image,
            uploader,
        };
    }

    /**
     * Update a gallery image (ANO/Admin only)
     */
    async updateImage(requesterId: string, imageId: string, dto: UpdateGalleryImageDto) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true },
        });

        if (requester?.role !== UserRole.ANO && requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can update gallery images');
        }

        const image = await this.prisma.galleryImage.findUnique({
            where: { id: imageId },
        });

        if (!image) {
            throw new NotFoundException('Image not found');
        }

        const updatedImage = await this.prisma.galleryImage.update({
            where: { id: imageId },
            data: {
                ...(dto.title !== undefined && { title: dto.title }),
                ...(dto.description !== undefined && { description: dto.description }),
                ...(dto.imagePath && { imagePath: dto.imagePath }),
                ...(dto.category !== undefined && { category: dto.category }),
                ...(dto.isHomepage !== undefined && { isHomepage: dto.isHomepage }),
                ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
            },
        });

        return updatedImage;
    }

    /**
     * Delete a gallery image (ANO/Admin only)
     */
    async deleteImage(requesterId: string, imageId: string) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true },
        });

        if (requester?.role !== UserRole.ANO && requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can delete gallery images');
        }

        const image = await this.prisma.galleryImage.findUnique({
            where: { id: imageId },
        });

        if (!image) {
            throw new NotFoundException('Image not found');
        }

        await this.prisma.galleryImage.delete({
            where: { id: imageId },
        });

        return { message: 'Image deleted successfully' };
    }

    /**
     * Toggle homepage visibility
     */
    async toggleHomepage(requesterId: string, imageId: string) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true },
        });

        if (requester?.role !== UserRole.ANO && requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can toggle homepage visibility');
        }

        const image = await this.prisma.galleryImage.findUnique({
            where: { id: imageId },
        });

        if (!image) {
            throw new NotFoundException('Image not found');
        }

        const updatedImage = await this.prisma.galleryImage.update({
            where: { id: imageId },
            data: { isHomepage: !image.isHomepage },
        });

        return updatedImage;
    }

    /**
     * Reorder gallery images
     */
    async reorderImages(requesterId: string, imageIds: string[]) {
        const requester = await this.prisma.user.findUnique({
            where: { id: requesterId },
            select: { role: true },
        });

        if (requester?.role !== UserRole.ANO && requester?.role !== UserRole.SUPER_ADMIN) {
            throw new ForbiddenException('Only ANO or Admin can reorder images');
        }

        // Update sort order for each image
        const updates = imageIds.map((id, index) =>
            this.prisma.galleryImage.update({
                where: { id },
                data: { sortOrder: index },
            })
        );

        await Promise.all(updates);

        return { message: 'Images reordered successfully' };
    }

    /**
     * Get gallery categories
     */
    async getCategories() {
        const images = await this.prisma.galleryImage.findMany({
            select: { category: true },
            where: { category: { not: null } },
            distinct: ['category'],
        });

        return images.map(i => i.category).filter(Boolean);
    }
}
