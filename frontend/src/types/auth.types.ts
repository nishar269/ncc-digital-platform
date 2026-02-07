// User roles enum - matching NCC hierarchy
export enum UserRole {
    SUPER_ADMIN = 'SUPER_ADMIN',
    ANO = 'ANO',
    SENIOR_CADET = 'SENIOR_CADET',
    JUNIOR_CADET = 'JUNIOR_CADET',
    ALUMNI = 'ALUMNI',
}

// Role display names
export const RoleDisplayNames: Record<UserRole, string> = {
    [UserRole.SUPER_ADMIN]: 'Super Admin',
    [UserRole.ANO]: 'Associate NCC Officer',
    [UserRole.SENIOR_CADET]: 'Senior Cadet',
    [UserRole.JUNIOR_CADET]: 'Junior Cadet',
    [UserRole.ALUMNI]: 'Alumni',
};

// Role hierarchy (higher number = more authority)
export const RoleHierarchy: Record<UserRole, number> = {
    [UserRole.SUPER_ADMIN]: 100,
    [UserRole.ANO]: 80,
    [UserRole.SENIOR_CADET]: 60,
    [UserRole.JUNIOR_CADET]: 40,
    [UserRole.ALUMNI]: 20,
};

// User interface
export interface User {
    id: string;
    regimentalNumber: string;
    email: string;
    phone?: string;
    role: UserRole;
    firstName: string;
    lastName: string;
    profileImage?: string;
    isVerified: boolean;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

// Auth state interface
export interface AuthState {
    user: User | null;
    accessToken: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
}

// Login request
export interface LoginRequest {
    regimentalNumber: string;
    password: string;
}

// Register request
export interface RegisterRequest {
    regimentalNumber: string;
    email: string;
    phone?: string;
    password: string;
    confirmPassword: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    unitId?: string;
    collegeId?: string;
}

// OTP verification request
export interface OtpVerifyRequest {
    regimentalNumber: string;
    otp: string;
}

// Auth response
export interface AuthResponse {
    user: User;
    accessToken: string;
    refreshToken: string;
}

// Password reset request
export interface PasswordResetRequest {
    email: string;
}

// New password request
export interface NewPasswordRequest {
    token: string;
    password: string;
    confirmPassword: string;
}
