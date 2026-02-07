// API Response wrapper
export interface ApiResponse<T> {
    success: boolean;
    data: T;
    message?: string;
    timestamp: string;
}

// Paginated response
export interface PaginatedResponse<T> {
    data: T[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
    };
}

// API Error
export interface ApiError {
    success: false;
    message: string;
    statusCode: number;
    errors?: Record<string, string[]>;
    timestamp: string;
}

// Query params for list endpoints
export interface QueryParams {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    [key: string]: string | number | boolean | undefined;
}
