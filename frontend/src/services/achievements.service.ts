import { apiClient } from './api.service';
import {
    Achievement,
    CreateAchievementRequest,
    UpdateAchievementRequest,
    AchievementStats,
    GalleryImage,
    CreateGalleryImageRequest,
    UpdateGalleryImageRequest,
    DisciplinaryRecord,
    CreateDisciplinaryRecordRequest,
    UpdateDisciplinaryRecordRequest,
    DisciplinaryStats,
} from '../types';

interface PaginatedResponse<T> {
    data: T[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

interface AchievementQuery {
    page?: number;
    limit?: number;
    type?: string;
    userId?: string;
    startDate?: string;
    endDate?: string;
}

interface GalleryQuery {
    page?: number;
    limit?: number;
    category?: string;
    isHomepage?: boolean;
}

interface DisciplinaryQuery {
    page?: number;
    limit?: number;
    status?: string;
    userId?: string;
}

// ============= ACHIEVEMENTS =============
class AchievementsService {
    private basePath = '/achievements';

    async getAchievements(query?: AchievementQuery): Promise<PaginatedResponse<Achievement>> {
        const params = new URLSearchParams();
        if (query?.page) params.append('page', query.page.toString());
        if (query?.limit) params.append('limit', query.limit.toString());
        if (query?.type) params.append('type', query.type);
        if (query?.userId) params.append('userId', query.userId);
        if (query?.startDate) params.append('startDate', query.startDate);
        if (query?.endDate) params.append('endDate', query.endDate);

        const url = params.toString() ? `${this.basePath}?${params.toString()}` : this.basePath;
        return apiClient.get<PaginatedResponse<Achievement>>(url);
    }

    async getAchievementById(id: string): Promise<Achievement> {
        return apiClient.get<Achievement>(`${this.basePath}/${id}`);
    }

    async createAchievement(data: CreateAchievementRequest): Promise<Achievement> {
        return apiClient.post<Achievement>(this.basePath, data);
    }

    async updateAchievement(id: string, data: UpdateAchievementRequest): Promise<Achievement> {
        return apiClient.patch<Achievement>(`${this.basePath}/${id}`, data);
    }

    async deleteAchievement(id: string): Promise<{ message: string }> {
        return apiClient.delete<{ message: string }>(`${this.basePath}/${id}`);
    }

    async getAchievementStats(userId?: string): Promise<AchievementStats> {
        const url = userId ? `${this.basePath}/stats?userId=${userId}` : `${this.basePath}/stats`;
        return apiClient.get<AchievementStats>(url);
    }

    async getRecentAchievements(limit: number = 10): Promise<Achievement[]> {
        return apiClient.get<Achievement[]>(`${this.basePath}/recent?limit=${limit}`);
    }
}

// ============= GALLERY =============
class GalleryService {
    private basePath = '/gallery';

    async getImages(query?: GalleryQuery): Promise<PaginatedResponse<GalleryImage>> {
        const params = new URLSearchParams();
        if (query?.page) params.append('page', query.page.toString());
        if (query?.limit) params.append('limit', query.limit.toString());
        if (query?.category) params.append('category', query.category);
        if (query?.isHomepage !== undefined) params.append('isHomepage', query.isHomepage.toString());

        const url = params.toString() ? `${this.basePath}?${params.toString()}` : this.basePath;
        return apiClient.get<PaginatedResponse<GalleryImage>>(url);
    }

    async getHomepageImages(): Promise<GalleryImage[]> {
        return apiClient.get<GalleryImage[]>(`${this.basePath}/homepage`);
    }

    async getImagesByCategory(category: string, limit?: number): Promise<GalleryImage[]> {
        const url = limit
            ? `${this.basePath}/category/${category}?limit=${limit}`
            : `${this.basePath}/category/${category}`;
        return apiClient.get<GalleryImage[]>(url);
    }

    async getImageById(id: string): Promise<GalleryImage> {
        return apiClient.get<GalleryImage>(`${this.basePath}/${id}`);
    }

    async createImage(data: CreateGalleryImageRequest): Promise<GalleryImage> {
        return apiClient.post<GalleryImage>(this.basePath, data);
    }

    async updateImage(id: string, data: UpdateGalleryImageRequest): Promise<GalleryImage> {
        return apiClient.patch<GalleryImage>(`${this.basePath}/${id}`, data);
    }

    async deleteImage(id: string): Promise<{ message: string }> {
        return apiClient.delete<{ message: string }>(`${this.basePath}/${id}`);
    }

    async toggleHomepage(id: string): Promise<GalleryImage> {
        return apiClient.put<GalleryImage>(`${this.basePath}/${id}/toggle-homepage`, {});
    }

    async reorderImages(imageIds: string[]): Promise<{ message: string }> {
        return apiClient.put<{ message: string }>(`${this.basePath}/reorder`, { imageIds });
    }

    async getCategories(): Promise<string[]> {
        return apiClient.get<string[]>(`${this.basePath}/categories`);
    }
}

// ============= DISCIPLINARY =============
class DisciplinaryService {
    private basePath = '/disciplinary';

    async getRecords(query?: DisciplinaryQuery): Promise<PaginatedResponse<DisciplinaryRecord>> {
        const params = new URLSearchParams();
        if (query?.page) params.append('page', query.page.toString());
        if (query?.limit) params.append('limit', query.limit.toString());
        if (query?.status) params.append('status', query.status);
        if (query?.userId) params.append('userId', query.userId);

        const url = params.toString() ? `${this.basePath}?${params.toString()}` : this.basePath;
        return apiClient.get<PaginatedResponse<DisciplinaryRecord>>(url);
    }

    async getRecordById(id: string): Promise<DisciplinaryRecord> {
        return apiClient.get<DisciplinaryRecord>(`${this.basePath}/${id}`);
    }

    async createRecord(data: CreateDisciplinaryRecordRequest): Promise<DisciplinaryRecord> {
        return apiClient.post<DisciplinaryRecord>(this.basePath, data);
    }

    async updateRecord(id: string, data: UpdateDisciplinaryRecordRequest): Promise<DisciplinaryRecord> {
        return apiClient.patch<DisciplinaryRecord>(`${this.basePath}/${id}`, data);
    }

    async resolveRecord(id: string, resolution: string): Promise<DisciplinaryRecord> {
        return apiClient.patch<DisciplinaryRecord>(`${this.basePath}/${id}/resolve`, { resolution });
    }

    async deleteRecord(id: string): Promise<{ message: string }> {
        return apiClient.delete<{ message: string }>(`${this.basePath}/${id}`);
    }

    async getStats(): Promise<DisciplinaryStats> {
        return apiClient.get<DisciplinaryStats>(`${this.basePath}/stats`);
    }
}

export const achievementsService = new AchievementsService();
export const galleryService = new GalleryService();
export const disciplinaryService = new DisciplinaryService();

export default {
    achievements: achievementsService,
    gallery: galleryService,
    disciplinary: disciplinaryService
};
