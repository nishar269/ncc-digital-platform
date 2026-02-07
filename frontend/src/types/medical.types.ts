// Medical & Emergency types
// Note: UpdateMedicalInfoRequest is exported from profile.types.ts

export interface MedicalEmergencyInfo {
    // User info
    userId: string;
    firstName: string;
    lastName: string;
    regimentalNumber: string;
    profileImage?: string;

    // Medical Info
    bloodGroup?: string;
    allergies?: string;
    medicalConditions?: string;
    medications?: string;
    doctorContact?: string;
    healthInsurance?: string;

    // Emergency Contact
    emergencyName?: string;
    emergencyRelation?: string;
    emergencyPhone?: string;
    emergencyPhone2?: string;
}

export interface MedicalAlertsResponse {
    totalWithAllergies: number;
    totalWithConditions: number;
    cadetsWithAlerts: MedicalEmergencyInfo[];
}

export const BLOOD_GROUPS = [
    'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'
] as const;

export type BloodGroup = typeof BLOOD_GROUPS[number];
