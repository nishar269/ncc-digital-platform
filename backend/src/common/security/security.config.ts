/**
 * Security Configuration for NCC Backend
 * 
 * This file contains security-related constants and configurations
 * to protect the application from common vulnerabilities.
 */

export const SecurityConfig = {
    // Rate Limiting
    rateLimit: {
        // Global rate limit (requests per window)
        global: {
            ttl: 60, // Time window in seconds
            limit: 100, // Max requests per window
        },
        // Auth endpoints (more restrictive)
        auth: {
            ttl: 60,
            limit: 10, // Prevent brute force
        },
        // AI Bot (as per requirements)
        aiBot: {
            ttl: 3600, // 1 hour
            limit: 20, // 20 questions per hour
        },
    },

    // Password Policy
    password: {
        minLength: 8,
        maxLength: 128,
        requireUppercase: true,
        requireLowercase: true,
        requireNumbers: true,
        requireSpecialChars: false, // Optional but recommended
    },

    // JWT Configuration
    jwt: {
        accessTokenExpiry: '15m',
        refreshTokenExpiry: '7d',
        algorithm: 'HS256' as const,
    },

    // File Upload
    upload: {
        maxFileSizeMB: 10,
        maxFileSizeBytes: 10 * 1024 * 1024,
        allowedMimeTypes: [
            'image/jpeg',
            'image/png',
            'image/gif',
            'image/webp',
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ],
        allowedExtensions: ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.pdf', '.doc', '.docx'],
    },

    // CORS
    cors: {
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    },

    // Security Headers
    headers: {
        'X-Frame-Options': 'DENY',
        'X-Content-Type-Options': 'nosniff',
        'X-XSS-Protection': '1; mode=block',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    },

    // Session Security
    session: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict' as const,
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    },

    // Input Validation
    input: {
        maxJsonSize: '1mb',
        maxUrlEncodedSize: '1mb',
    },

    // Account Security
    account: {
        maxLoginAttempts: 5,
        lockoutDuration: 15 * 60 * 1000, // 15 minutes
        passwordResetExpiry: 60 * 60 * 1000, // 1 hour
        otpExpiry: 10 * 60 * 1000, // 10 minutes
    },
};

/**
 * Validate password against security policy
 */
export function validatePassword(password: string): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const policy = SecurityConfig.password;

    if (password.length < policy.minLength) {
        errors.push(`Password must be at least ${policy.minLength} characters`);
    }

    if (password.length > policy.maxLength) {
        errors.push(`Password must not exceed ${policy.maxLength} characters`);
    }

    if (policy.requireUppercase && !/[A-Z]/.test(password)) {
        errors.push('Password must contain at least one uppercase letter');
    }

    if (policy.requireLowercase && !/[a-z]/.test(password)) {
        errors.push('Password must contain at least one lowercase letter');
    }

    if (policy.requireNumbers && !/[0-9]/.test(password)) {
        errors.push('Password must contain at least one number');
    }

    if (policy.requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        errors.push('Password must contain at least one special character');
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}

/**
 * Sanitize user input to prevent XSS
 */
export function sanitizeInput(input: string): string {
    return input
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .replace(/\//g, '&#x2F;');
}

/**
 * Check if file extension is allowed
 */
export function isAllowedFileExtension(filename: string): boolean {
    const ext = filename.substring(filename.lastIndexOf('.')).toLowerCase();
    return SecurityConfig.upload.allowedExtensions.includes(ext);
}

/**
 * Check if MIME type is allowed
 */
export function isAllowedMimeType(mimeType: string): boolean {
    return SecurityConfig.upload.allowedMimeTypes.includes(mimeType);
}

export default SecurityConfig;
