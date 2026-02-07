import { apiClient } from './api.service';
import {
    UserProfile,
    UpdateProfileRequest,
    UpdateCadetProfileRequest,
    UpdateMedicalInfoRequest,
    EditsRemainingResponse,
    CadetListItem,
    CadetProfile,
    PaginatedResponse,
} from '../types';

const PROFILE_ENDPOINT = '/profile';

/**
 * Profile Service - handles all profile-related API calls
 */
export const profileService = {
    /**
     * Get current user's profile
     */
    async getMyProfile(): Promise<UserProfile> {
        return apiClient.get<UserProfile>(`${PROFILE_ENDPOINT}/me`);
    },

    /**
     * Get remaining edit count for current user
     */
    async getRemainingEdits(): Promise<EditsRemainingResponse> {
        return apiClient.get<EditsRemainingResponse>(`${PROFILE_ENDPOINT}/edits-remaining`);
    },

    /**
     * Update current user's basic profile
     */
    async updateMyProfile(data: UpdateProfileRequest): Promise<UserProfile> {
        return apiClient.put<UserProfile>(`${PROFILE_ENDPOINT}/me`, data);
    },

    /**
     * Update cadet extended profile
     */
    async updateCadetProfile(data: UpdateCadetProfileRequest): Promise<CadetProfile> {
        return apiClient.put<CadetProfile>(`${PROFILE_ENDPOINT}/me/cadet-info`, data);
    },

    /**
     * Update own medical info
     */
    async updateMyMedicalInfo(data: UpdateMedicalInfoRequest): Promise<{ message: string }> {
        return apiClient.put<{ message: string }>(`${PROFILE_ENDPOINT}/me/medical`, data);
    },

    /**
     * Acknowledge code of conduct
     */
    async acknowledgeConductCode(): Promise<{ message: string }> {
        return apiClient.patch<{ message: string }>(`${PROFILE_ENDPOINT}/me/acknowledge-conduct`);
    },

    /**
     * Get profile by user ID (ANO/Admin)
     */
    async getProfileById(userId: string): Promise<UserProfile> {
        return apiClient.get<UserProfile>(`${PROFILE_ENDPOINT}/${userId}`);
    },

    /**
     * Get all cadets (ANO/Admin only)
     */
    async getAllCadets(params?: {
        page?: number;
        limit?: number;
        search?: string;
        wing?: string;
        year?: number;
        unitId?: string;
        collegeId?: string;
    }): Promise<PaginatedResponse<CadetListItem>> {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.search) queryParams.append('search', params.search);
        if (params?.wing) queryParams.append('wing', params.wing);
        if (params?.year) queryParams.append('year', params.year.toString());
        if (params?.unitId) queryParams.append('unitId', params.unitId);
        if (params?.collegeId) queryParams.append('collegeId', params.collegeId);

        const query = queryParams.toString();
        return apiClient.get<PaginatedResponse<CadetListItem>>(
            `${PROFILE_ENDPOINT}/cadets${query ? `?${query}` : ''}`
        );
    },

    /**
     * Update another user's medical info (ANO only)
     */
    async updateUserMedicalInfo(
        userId: string,
        data: UpdateMedicalInfoRequest
    ): Promise<{ message: string }> {
        return apiClient.put<{ message: string }>(`${PROFILE_ENDPOINT}/${userId}/medical`, data);
    },

    /**
     * Upload profile image
     */
    async uploadProfileImage(file: File): Promise<{ imageUrl: string }> {
        const formData = new FormData();
        formData.append('file', file);
        return apiClient.upload<{ imageUrl: string }>(`${PROFILE_ENDPOINT}/me/image`, formData);
    },
};

export default profileService;
