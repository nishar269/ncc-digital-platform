import { apiClient } from './api.service';
import {
    Document,
    DocumentType,
    PaginatedResponse,
} from '../types';

const DOCUMENTS_ENDPOINT = '/documents';

/**
 * Documents Service - handles all document-related API calls
 */
export const documentsService = {
    /**
     * Upload a document
     */
    async uploadDocument(
        type: DocumentType,
        name: string,
        file: File,
        expiryDate?: string
    ): Promise<Document> {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('type', type);
        formData.append('name', name);
        if (expiryDate) {
            formData.append('expiryDate', expiryDate);
        }
        return apiClient.upload<Document>(DOCUMENTS_ENDPOINT, formData);
    },

    /**
     * Get my documents
     */
    async getMyDocuments(params?: {
        type?: DocumentType;
        isVerified?: boolean;
    }): Promise<Document[]> {
        const queryParams = new URLSearchParams();
        if (params?.type) queryParams.append('type', params.type);
        if (params?.isVerified !== undefined) {
            queryParams.append('isVerified', params.isVerified.toString());
        }

        const query = queryParams.toString();
        return apiClient.get<Document[]>(
            `${DOCUMENTS_ENDPOINT}/me${query ? `?${query}` : ''}`
        );
    },

    /**
     * Get document by ID
     */
    async getDocumentById(documentId: string): Promise<Document> {
        return apiClient.get<Document>(`${DOCUMENTS_ENDPOINT}/${documentId}`);
    },

    /**
     * Update document metadata
     */
    async updateDocument(
        documentId: string,
        data: { name?: string; expiryDate?: string }
    ): Promise<Document> {
        return apiClient.put<Document>(`${DOCUMENTS_ENDPOINT}/${documentId}`, data);
    },

    /**
     * Delete document
     */
    async deleteDocument(documentId: string): Promise<{ message: string }> {
        return apiClient.delete<{ message: string }>(`${DOCUMENTS_ENDPOINT}/${documentId}`);
    },

    /**
     * Get pending documents for verification (ANO/Admin)
     */
    async getPendingDocuments(params?: {
        page?: number;
        limit?: number;
        type?: DocumentType;
    }): Promise<PaginatedResponse<Document>> {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.type) queryParams.append('type', params.type);

        const query = queryParams.toString();
        return apiClient.get<PaginatedResponse<Document>>(
            `${DOCUMENTS_ENDPOINT}/pending${query ? `?${query}` : ''}`
        );
    },

    /**
     * Get expiring documents (ANO/Admin)
     */
    async getExpiringDocuments(daysAhead?: number): Promise<Document[]> {
        const query = daysAhead ? `?days=${daysAhead}` : '';
        return apiClient.get<Document[]>(`${DOCUMENTS_ENDPOINT}/expiring${query}`);
    },

    /**
     * Get documents for a specific user (ANO/Admin)
     */
    async getUserDocuments(
        userId: string,
        type?: DocumentType
    ): Promise<Document[]> {
        const query = type ? `?type=${type}` : '';
        return apiClient.get<Document[]>(`${DOCUMENTS_ENDPOINT}/user/${userId}${query}`);
    },

    /**
     * Verify document (ANO/Admin)
     */
    async verifyDocument(documentId: string): Promise<Document> {
        return apiClient.post<Document>(`${DOCUMENTS_ENDPOINT}/${documentId}/verify`);
    },

    /**
     * Reject document (ANO/Admin)
     */
    async rejectDocument(documentId: string, remarks?: string): Promise<{ message: string }> {
        return apiClient.post<{ message: string }>(
            `${DOCUMENTS_ENDPOINT}/${documentId}/reject`,
            { remarks }
        );
    },

    /**
     * Get document download URL
     */
    getDocumentUrl(filePath: string): string {
        // If it's already a full URL, return as is
        if (filePath.startsWith('http')) {
            return filePath;
        }
        // Otherwise, construct the full URL
        return `${window.location.origin}${filePath}`;
    },
};

export default documentsService;
