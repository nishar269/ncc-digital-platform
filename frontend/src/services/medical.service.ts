import { apiClient } from './api.service';
import {
    MedicalEmergencyInfo,
    MedicalAlertsResponse,
    UpdateMedicalInfoRequest,
    UpdateCadetProfileRequest,
} from '../types';

class MedicalService {
    private basePath = '/medical';

    /**
     * Get own medical and emergency info
     */
    async getMyMedicalInfo(): Promise<MedicalEmergencyInfo> {
        return apiClient.get<MedicalEmergencyInfo>(`${this.basePath}/me`);
    }

    /**
     * Get medical info for a specific user (requires permission)
     */
    async getMedicalInfo(userId: string): Promise<MedicalEmergencyInfo> {
        return apiClient.get<MedicalEmergencyInfo>(`${this.basePath}/user/${userId}`);
    }

    /**
     * Update own medical info
     */
    async updateMyMedicalInfo(data: UpdateMedicalInfoRequest): Promise<MedicalEmergencyInfo> {
        return apiClient.patch<MedicalEmergencyInfo>(`${this.basePath}/me/medical`, data);
    }

    /**
     * Update medical info for a specific user (ANO/Admin)
     */
    async updateMedicalInfo(userId: string, data: UpdateMedicalInfoRequest): Promise<MedicalEmergencyInfo> {
        return apiClient.patch<MedicalEmergencyInfo>(`${this.basePath}/user/${userId}/medical`, data);
    }

    /**
     * Update own emergency contact
     */
    async updateMyEmergencyContact(data: Partial<UpdateCadetProfileRequest>): Promise<MedicalEmergencyInfo> {
        return apiClient.patch<MedicalEmergencyInfo>(`${this.basePath}/me/emergency`, data);
    }

    /**
     * Update emergency contact for a specific user (ANO/Admin)
     */
    async updateEmergencyContact(userId: string, data: Partial<UpdateCadetProfileRequest>): Promise<MedicalEmergencyInfo> {
        return apiClient.patch<MedicalEmergencyInfo>(`${this.basePath}/user/${userId}/emergency`, data);
    }

    /**
     * Update own blood group
     */
    async updateMyBloodGroup(bloodGroup: string): Promise<MedicalEmergencyInfo> {
        return apiClient.patch<MedicalEmergencyInfo>(`${this.basePath}/me/blood-group`, { bloodGroup });
    }

    /**
     * Get emergency contacts list (ANO/Admin only)
     */
    async getEmergencyContacts(userIds?: string[]): Promise<MedicalEmergencyInfo[]> {
        const params = userIds ? `?userIds=${userIds.join(',')}` : '';
        return apiClient.get<MedicalEmergencyInfo[]>(`${this.basePath}/emergency-contacts${params}`);
    }

    /**
     * Get medical alerts summary (ANO/Admin only)
     */
    async getMedicalAlerts(): Promise<MedicalAlertsResponse> {
        return apiClient.get<MedicalAlertsResponse>(`${this.basePath}/alerts`);
    }
}

export const medicalService = new MedicalService();
export default medicalService;
