import { API_BASE_URL, API_TIMEOUT } from '../config/api.config';
import { store } from '../store';
import { logout, updateTokens } from '../store/slices/authSlice';

interface RequestConfig extends RequestInit {
    timeout?: number;
}

class ApiClient {
    private baseUrl: string;
    private timeout: number;
    private isRefreshing: boolean = false;
    private refreshSubscribers: ((token: string) => void)[] = [];

    constructor(baseUrl: string, timeout: number = API_TIMEOUT) {
        this.baseUrl = baseUrl;
        this.timeout = timeout;
    }

    private getAuthHeader(): Record<string, string> {
        const token = store.getState().auth.accessToken;
        return token ? { Authorization: `Bearer ${token}` } : {};
    }

    private async refreshAccessToken(): Promise<string | null> {
        const refreshToken = store.getState().auth.refreshToken;
        if (!refreshToken) return null;

        try {
            const response = await fetch(`${this.baseUrl}/auth/refresh`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken }),
            });

            if (!response.ok) {
                throw new Error('Token refresh failed');
            }

            const data = await response.json();
            store.dispatch(updateTokens({
                accessToken: data.accessToken,
                refreshToken: data.refreshToken,
            }));

            return data.accessToken;
        } catch {
            store.dispatch(logout());
            return null;
        }
    }

    private subscribeToTokenRefresh(callback: (token: string) => void): void {
        this.refreshSubscribers.push(callback);
    }

    private notifySubscribers(token: string): void {
        this.refreshSubscribers.forEach(callback => callback(token));
        this.refreshSubscribers = [];
    }

    async request<T>(endpoint: string, config: RequestConfig = {}): Promise<T> {
        const { timeout = this.timeout, ...fetchConfig } = config;

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            ...this.getAuthHeader(),
            ...(config.headers as Record<string, string>),
        };

        try {
            let response = await fetch(`${this.baseUrl}${endpoint}`, {
                ...fetchConfig,
                headers,
                signal: controller.signal,
            });

            // Handle 401 - Token expired (but not for public auth endpoints)
            const isAuthEndpoint = endpoint.startsWith('/auth/') &&
                !endpoint.includes('/me') &&
                !endpoint.includes('/logout');

            if (response.status === 401 && !isAuthEndpoint) {
                if (!this.isRefreshing) {
                    this.isRefreshing = true;
                    const newToken = await this.refreshAccessToken();

                    if (newToken) {
                        this.isRefreshing = false;
                        this.notifySubscribers(newToken);

                        // Retry original request
                        response = await fetch(`${this.baseUrl}${endpoint}`, {
                            ...fetchConfig,
                            headers: {
                                ...headers,
                                Authorization: `Bearer ${newToken}`,
                            },
                            signal: controller.signal,
                        });
                    } else {
                        this.isRefreshing = false;
                        throw new Error('Session expired. Please login again.');
                    }
                } else {
                    // Wait for token refresh
                    return new Promise((resolve, reject) => {
                        this.subscribeToTokenRefresh(async (token) => {
                            try {
                                const retryResponse = await fetch(`${this.baseUrl}${endpoint}`, {
                                    ...fetchConfig,
                                    headers: {
                                        ...headers,
                                        Authorization: `Bearer ${token}`,
                                    },
                                });
                                const data = await retryResponse.json();
                                resolve(data);
                            } catch (error) {
                                reject(error);
                            }
                        });
                    });
                }
            }

            clearTimeout(timeoutId);

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw {
                    status: response.status,
                    message: errorData.message || 'An error occurred',
                    errors: errorData.errors,
                };
            }

            // Handle empty responses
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

    // File upload
    async upload<T>(endpoint: string, formData: FormData): Promise<T> {
        const token = store.getState().auth.accessToken;
        const headers: Record<string, string> = token
            ? { Authorization: `Bearer ${token}` }
            : {};

        const response = await fetch(`${this.baseUrl}${endpoint}`, {
            method: 'POST',
            headers,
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
