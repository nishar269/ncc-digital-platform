import { apiClient } from './api.service';

export interface PublicStats {
    totalCadets: number;
    totalUnits: number;
    totalColleges: number;
    totalAchievements: number;
    platformUptime: string;
    accessStatus: string;
}

export const publicService = {
    getStats: async (): Promise<PublicStats> => {
        return apiClient.get<PublicStats>('/public/stats');
    },
};
