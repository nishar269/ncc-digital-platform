// Wing types - NCC branches
export enum Wing {
    ARMY = 'ARMY',
    NAVY = 'NAVY',
    AIR = 'AIR',
}

// Gender enum
export enum Gender {
    MALE = 'MALE',
    FEMALE = 'FEMALE',
    OTHER = 'OTHER',
}

// Document types
export enum DocumentType {
    IDENTITY_PROOF = 'IDENTITY_PROOF',
    EDUCATIONAL = 'EDUCATIONAL',
    NCC_CERTIFICATE = 'NCC_CERTIFICATE',
    CAMP_CERTIFICATE = 'CAMP_CERTIFICATE',
    MEDICAL = 'MEDICAL',
    OTHER = 'OTHER',
}

// Display names for wings
export const WingDisplayNames: Record<Wing, string> = {
    [Wing.ARMY]: 'Army Wing',
    [Wing.NAVY]: 'Navy Wing',
    [Wing.AIR]: 'Air Wing',
};

// Display names for document types
export const DocumentTypeDisplayNames: Record<DocumentType, string> = {
    [DocumentType.IDENTITY_PROOF]: 'Identity Proof',
    [DocumentType.EDUCATIONAL]: 'Educational Certificate',
    [DocumentType.NCC_CERTIFICATE]: 'NCC Certificate',
    [DocumentType.CAMP_CERTIFICATE]: 'Camp Certificate',
    [DocumentType.MEDICAL]: 'Medical Document',
    [DocumentType.OTHER]: 'Other Document',
};

// Unit interface
export interface Unit {
    id: string;
    code: string;
    name: string;
    battalion: string;
    location?: string;
}

// College interface
export interface College {
    id: string;
    code: string;
    name: string;
    address?: string;
}

// Cadet extended profile
export interface CadetProfile {
    id: string;
    userId: string;
    permanentAddress?: string;
    currentAddress?: string;
    city?: string;
    state?: string;
    pincode?: string;
    emergencyName?: string;
    emergencyRelation?: string;
    emergencyPhone?: string;
    emergencyPhone2?: string;
    allergies?: string;
    medicalConditions?: string;
    medications?: string;
    doctorContact?: string;
    healthInsurance?: string;
    conductAcknowledged: boolean;
    conductAcknowledgedAt?: string;
}

// Full user profile
export interface UserProfile {
    id: string;
    regimentalNumber: string;
    email: string;
    phone?: string;
    role: string;
    firstName: string;
    lastName: string;
    dateOfBirth?: string;
    gender?: Gender;
    bloodGroup?: string;
    profileImage?: string;
    wing?: Wing;
    rank?: string;
    enrollmentYear?: number;
    isVerified: boolean;
    isActive: boolean;
    profileEditCount: number;
    lastProfileEditAt?: string;
    unit?: Unit;
    college?: College;
    cadetProfile?: CadetProfile;
    createdAt: string;
    updatedAt: string;
}

// Update basic profile request
export interface UpdateProfileRequest {
    firstName?: string;
    lastName?: string;
    dateOfBirth?: string;
    gender?: Gender;
    bloodGroup?: string;
    phone?: string;
    wing?: Wing;
    rank?: string;
}

// Update cadet profile request
export interface UpdateCadetProfileRequest {
    permanentAddress?: string;
    currentAddress?: string;
    city?: string;
    state?: string;
    pincode?: string;
    emergencyName?: string;
    emergencyRelation?: string;
    emergencyPhone?: string;
    emergencyPhone2?: string;
}

// Update medical info request
export interface UpdateMedicalInfoRequest {
    allergies?: string;
    medicalConditions?: string;
    medications?: string;
    doctorContact?: string;
    healthInsurance?: string;
}

// Edit remaining response
export interface EditsRemainingResponse {
    remainingEdits: number;
    unlimited: boolean;
}

// Document interface
export interface Document {
    id: string;
    userId: string;
    type: DocumentType;
    name: string;
    filePath: string;
    fileSize: number;
    mimeType: string;
    expiryDate?: string;
    isVerified: boolean;
    verifiedAt?: string;
    verifiedBy?: string;
    isArchived: boolean;
    createdAt: string;
    updatedAt: string;
    user?: {
        id: string;
        firstName: string;
        lastName: string;
        regimentalNumber: string;
    };
}

// Upload document request
export interface UploadDocumentRequest {
    type: DocumentType;
    name: string;
    expiryDate?: string;
    file: File;
}

// Cadet list item (for ANO view)
export interface CadetListItem {
    id: string;
    regimentalNumber: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    role: string;
    wing?: Wing;
    rank?: string;
    enrollmentYear?: number;
    profileImage?: string;
    isVerified: boolean;
    unit?: {
        id: string;
        name: string;
        code: string;
    };
    college?: {
        id: string;
        name: string;
        code: string;
    };
}
