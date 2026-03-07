import { API_BASE_URL, API_TIMEOUT } from '../config/api.config';

interface RequestConfig extends RequestInit {
    timeout?: number;
}

declare global {
    interface Window {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        Clerk?: any;
    }
}

class ApiClient {
    private baseUrl: string;
    private timeout: number;

    constructor(baseUrl: string, timeout: number = API_TIMEOUT) {
        this.baseUrl = baseUrl;
        this.timeout = timeout;
    }

    private async getAuthHeader(): Promise<Record<string, string>> {
        if (typeof window !== 'undefined' && window.Clerk && window.Clerk.session) {
            try {
                const token = await window.Clerk.session.getToken();
                if (token) {
                    return { Authorization: `Bearer ${token}` };
                }
            } catch (err) {
                console.error('Error fetching clerk token', err);
            }
        }
        return {};
    }

    async request<T>(endpoint: string, config: RequestConfig = {}): Promise<T> {
        const { timeout = this.timeout, ...fetchConfig } = config;

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        const authHeaders = await this.getAuthHeader();

        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            ...authHeaders,
            ...((config.headers as Record<string, string>) || {}),
        };

        try {
            const response = await fetch(`${this.baseUrl}${endpoint}`, {
                ...fetchConfig,
                headers,
                signal: controller.signal,
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw {
                    status: response.status,
                    message: errorData.message || 'An error occurred',
                    errors: errorData.errors,
                };
            }

            const text = await response.text();
            return text ? JSON.parse(text) : ({} as T);
        } catch (error) {
            clearTimeout(timeoutId);

            if (error instanceof Error && error.name === 'AbortError') {
                throw new Error('Request timeout');
            }

            throw error;
        }
    }

    // HTTP Methods
    get<T>(endpoint: string, config?: RequestConfig): Promise<T> {
        return this.request<T>(endpoint, { ...config, method: 'GET' });
    }

    post<T>(endpoint: string, data?: unknown, config?: RequestConfig): Promise<T> {
        return this.request<T>(endpoint, {
            ...config,
            method: 'POST',
            body: data ? JSON.stringify(data) : undefined,
        });
    }

    put<T>(endpoint: string, data?: unknown, config?: RequestConfig): Promise<T> {
        return this.request<T>(endpoint, {
            ...config,
            method: 'PUT',
            body: data ? JSON.stringify(data) : undefined,
        });
    }

    patch<T>(endpoint: string, data?: unknown, config?: RequestConfig): Promise<T> {
        return this.request<T>(endpoint, {
            ...config,
            method: 'PATCH',
            body: data ? JSON.stringify(data) : undefined,
        });
    }

    delete<T>(endpoint: string, config?: RequestConfig): Promise<T> {
        return this.request<T>(endpoint, { ...config, method: 'DELETE' });
    }

    // Blob download
    async download(endpoint: string, config: RequestConfig = {}): Promise<Blob> {
        const { timeout = this.timeout, ...fetchConfig } = config;
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);
        const authHeaders = await this.getAuthHeader();

        try {
            const response = await fetch(`${this.baseUrl}${endpoint}`, {
                ...fetchConfig,
                headers: { ...authHeaders, ...((config.headers as Record<string, string>) || {}) },
                signal: controller.signal,
            });
            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error('Download failed');
            }

            return await response.blob();
        } catch (error) {
            clearTimeout(timeoutId);
            throw error;
        }
    }

    // File upload
    async upload<T>(endpoint: string, formData: FormData): Promise<T> {
        const authHeaders = await this.getAuthHeader();

        const response = await fetch(`${this.baseUrl}${endpoint}`, {
            method: 'POST',
            headers: authHeaders,
            body: formData,
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw {
                status: response.status,
                message: errorData.message || 'Upload failed',
            };
        }

        return response.json();
    }
}

// Export singleton instance
export const apiClient = new ApiClient(API_BASE_URL);
