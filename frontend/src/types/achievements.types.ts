// Achievement types - matching backend schema

export enum AchievementType {
    AWARD = 'AWARD',
    CERTIFICATE = 'CERTIFICATE',
    COMPETITION = 'COMPETITION',
    LEADERSHIP = 'LEADERSHIP',
    SPECIAL_MENTION = 'SPECIAL_MENTION',
    OTHER = 'OTHER',
}

export const AchievementTypeDisplayNames: Record<AchievementType, string> = {
    [AchievementType.AWARD]: 'Award',
    [AchievementType.CERTIFICATE]: 'Certificate',
    [AchievementType.COMPETITION]: 'Competition',
    [AchievementType.LEADERSHIP]: 'Leadership Role',
    [AchievementType.SPECIAL_MENTION]: 'Special Mention',
    [AchievementType.OTHER]: 'Other',
};

export const AchievementTypeColors: Record<AchievementType, { bg: string; text: string }> = {
    [AchievementType.AWARD]: { bg: 'rgba(245, 158, 11, 0.15)', text: '#f59e0b' },
    [AchievementType.CERTIFICATE]: { bg: 'rgba(59, 130, 246, 0.15)', text: '#3b82f6' },
    [AchievementType.COMPETITION]: { bg: 'rgba(16, 185, 129, 0.15)', text: '#10b981' },
    [AchievementType.LEADERSHIP]: { bg: 'rgba(168, 85, 247, 0.15)', text: '#a855f7' },
    [AchievementType.SPECIAL_MENTION]: { bg: 'rgba(236, 72, 153, 0.15)', text: '#ec4899' },
    [AchievementType.OTHER]: { bg: 'rgba(107, 114, 128, 0.15)', text: '#6b7280' },
};

export interface Achievement {
    id: string;
    userId: string;
    title: string;
    description?: string;
    date: string;
    type: AchievementType;
    imagePath?: string;
    createdAt: string;
    updatedAt: string;
    user?: {
        id: string;
        firstName: string;
        lastName: string;
        regimentalNumber: string;
        profileImage?: string;
        wing?: string;
        rank?: string;
    };
}

export interface CreateAchievementRequest {
    title: string;
    description?: string;
    date: string;
    type: AchievementType;
    imagePath?: string;
    userId?: string; // For ANO to add achievements for cadets
}

export interface UpdateAchievementRequest {
    title?: string;
    description?: string;
    date?: string;
    type?: AchievementType;
    imagePath?: string;
}

export interface AchievementStats {
    total: number;
    byType: Record<string, number>;
    byYear: Record<string, number>;
}

// Gallery types
export interface GalleryImage {
    id: string;
    title?: string;
    description?: string;
    imagePath: string;
    category?: string;
    isHomepage: boolean;
    sortOrder: number;
    uploadedBy: string;
    createdAt: string;
    uploader?: {
        id: string;
        firstName: string;
        lastName: string;
    };
}

export interface CreateGalleryImageRequest {
    title?: string;
    description?: string;
    imagePath: string;
    category?: string;
    isHomepage?: boolean;
    sortOrder?: number;
}

export interface UpdateGalleryImageRequest {
    title?: string;
    description?: string;
    imagePath?: string;
    category?: string;
    isHomepage?: boolean;
    sortOrder?: number;
}

// Disciplinary types (for admin use)
export enum DisciplinaryStatus {
    PENDING = 'PENDING',
    RESOLVED = 'RESOLVED',
}

export const DisciplinaryStatusDisplayNames: Record<DisciplinaryStatus, string> = {
    [DisciplinaryStatus.PENDING]: 'Pending',
    [DisciplinaryStatus.RESOLVED]: 'Resolved',
};

export const DisciplinaryStatusColors: Record<DisciplinaryStatus, { bg: string; text: string }> = {
    [DisciplinaryStatus.PENDING]: { bg: 'rgba(245, 158, 11, 0.15)', text: '#f59e0b' },
    [DisciplinaryStatus.RESOLVED]: { bg: 'rgba(16, 185, 129, 0.15)', text: '#10b981' },
};

export interface DisciplinaryRecord {
    id: string;
    userId: string;
    incident: string;
    date: string;
    actionTaken?: string;
    status: DisciplinaryStatus;
    remarks?: string;
    recordedBy: string;
    createdAt: string;
    updatedAt: string;
    user?: {
        id: string;
        firstName: string;
        lastName: string;
        regimentalNumber: string;
        profileImage?: string;
        wing?: string;
    };
    recorder?: {
        id: string;
        firstName: string;
        lastName: string;
    };
}

export interface CreateDisciplinaryRecordRequest {
    userId: string;
    incident: string;
    date: string;
    actionTaken?: string;
    status?: DisciplinaryStatus;
    remarks?: string;
}

export interface UpdateDisciplinaryRecordRequest {
    incident?: string;
    date?: string;
    actionTaken?: string;
    status?: DisciplinaryStatus;
    remarks?: string;
}

export interface DisciplinaryStats {
    total: number;
    pending: number;
    resolved: number;
    recentRecords: DisciplinaryRecord[];
}
