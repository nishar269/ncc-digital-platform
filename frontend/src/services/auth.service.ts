import { apiClient } from './api.service';
import { API_ENDPOINTS } from '../config/api.config';
import {
    LoginRequest,
    RegisterRequest,
    OtpVerifyRequest,
    AuthResponse,
    User,
    PasswordResetRequest,
    NewPasswordRequest,
} from '../types';

class AuthService {
    // Login with regimental number and password
    async login(credentials: LoginRequest): Promise<AuthResponse> {
        return apiClient.post<AuthResponse>(API_ENDPOINTS.AUTH.LOGIN, credentials);
    }

    // Register new user (returns tokens directly - no OTP needed)
    async register(data: Omit<RegisterRequest, 'confirmPassword'>): Promise<AuthResponse> {
        return apiClient.post<AuthResponse>(API_ENDPOINTS.AUTH.REGISTER, data);
    }

    // Verify OTP after registration
    async verifyOtp(data: OtpVerifyRequest): Promise<AuthResponse> {
        return apiClient.post<AuthResponse>(API_ENDPOINTS.AUTH.VERIFY_OTP, data);
    }

    // Resend OTP
    async resendOtp(regimentalNumber: string): Promise<{ message: string }> {
        return apiClient.post(API_ENDPOINTS.AUTH.RESEND_OTP, { regimentalNumber });
    }

    // Logout
    async logout(): Promise<void> {
        return apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
    }

    // Get current user
    async getCurrentUser(): Promise<User> {
        return apiClient.get<User>(API_ENDPOINTS.AUTH.ME);
    }

    // Request password reset
    async forgotPassword(data: PasswordResetRequest): Promise<{ message: string }> {
        return apiClient.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, data);
    }

    // Reset password with token
    async resetPassword(data: NewPasswordRequest): Promise<{ message: string }> {
        return apiClient.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, data);
    }
}

export const authService = new AuthService();
