import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { documentsService } from '../../services';
import { Document, DocumentType } from '../../types';

interface DocumentsState {
    documents: Document[];
    selectedDocument: Document | null;
    pendingDocuments: Document[];
    pendingMeta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    } | null;
    isLoading: boolean;
    isUploading: boolean;
    error: string | null;
    uploadProgress: number;
}

const initialState: DocumentsState = {
    documents: [],
    selectedDocument: null,
    pendingDocuments: [],
    pendingMeta: null,
    isLoading: false,
    isUploading: false,
    error: null,
    uploadProgress: 0,
};

// Async thunks
export const fetchMyDocuments = createAsyncThunk(
    'documents/fetchMyDocuments',
    async (
        params: { type?: DocumentType; isVerified?: boolean } | undefined,
        { rejectWithValue }
    ) => {
        try {
            const documents = await documentsService.getMyDocuments(params);
            return documents;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to fetch documents');
        }
    }
);

export const uploadDocument = createAsyncThunk(
    'documents/uploadDocument',
    async (
        data: { type: DocumentType; name: string; file: File; expiryDate?: string },
        { rejectWithValue }
    ) => {
        try {
            const document = await documentsService.uploadDocument(
                data.type,
                data.name,
                data.file,
                data.expiryDate
            );
            return document;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to upload document');
        }
    }
);

export const deleteDocument = createAsyncThunk(
    'documents/deleteDocument',
    async (documentId: string, { rejectWithValue }) => {
        try {
            await documentsService.deleteDocument(documentId);
            return documentId;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to delete document');
        }
    }
);

export const fetchPendingDocuments = createAsyncThunk(
    'documents/fetchPendingDocuments',
    async (
        params: { page?: number; limit?: number; type?: DocumentType } | undefined,
        { rejectWithValue }
    ) => {
        try {
            const result = await documentsService.getPendingDocuments(params);
            return result;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to fetch pending documents');
        }
    }
);

export const verifyDocument = createAsyncThunk(
    'documents/verifyDocument',
    async (documentId: string, { rejectWithValue }) => {
        try {
            const document = await documentsService.verifyDocument(documentId);
            return document;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to verify document');
        }
    }
);

export const rejectDocument = createAsyncThunk(
    'documents/rejectDocument',
    async (
        { documentId, remarks }: { documentId: string; remarks?: string },
        { rejectWithValue }
    ) => {
        try {
            await documentsService.rejectDocument(documentId, remarks);
            return documentId;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to reject document');
        }
    }
);

// Slice
const documentsSlice = createSlice({
    name: 'documents',
    initialState,
    reducers: {
        clearDocumentsError: (state) => {
            state.error = null;
        },
        resetDocumentsState: () => initialState,
        setSelectedDocument: (state, action: PayloadAction<Document | null>) => {
            state.selectedDocument = action.payload;
        },
        setUploadProgress: (state, action: PayloadAction<number>) => {
            state.uploadProgress = action.payload;
        },
    },
    extraReducers: (builder) => {
        // Fetch my documents
        builder
            .addCase(fetchMyDocuments.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchMyDocuments.fulfilled, (state, action) => {
                state.isLoading = false;
                state.documents = action.payload;
            })
            .addCase(fetchMyDocuments.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload as string;
            });

        // Upload document
        builder
            .addCase(uploadDocument.pending, (state) => {
                state.isUploading = true;
                state.error = null;
                state.uploadProgress = 0;
            })
            .addCase(uploadDocument.fulfilled, (state, action) => {
                state.isUploading = false;
                state.documents.unshift(action.payload);
                state.uploadProgress = 100;
            })
            .addCase(uploadDocument.rejected, (state, action) => {
                state.isUploading = false;
                state.error = action.payload as string;
                state.uploadProgress = 0;
            });

        // Delete document
        builder
            .addCase(deleteDocument.pending, (state) => {
                state.error = null;
            })
            .addCase(deleteDocument.fulfilled, (state, action) => {
                state.documents = state.documents.filter((d) => d.id !== action.payload);
            })
            .addCase(deleteDocument.rejected, (state, action) => {
                state.error = action.payload as string;
            });

        // Fetch pending documents
        builder
            .addCase(fetchPendingDocuments.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchPendingDocuments.fulfilled, (state, action) => {
                state.isLoading = false;
                state.pendingDocuments = action.payload.data;
                state.pendingMeta = action.payload.meta;
            })
            .addCase(fetchPendingDocuments.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload as string;
            });

        // Verify document
        builder
            .addCase(verifyDocument.pending, (state) => {
                state.error = null;
            })
            .addCase(verifyDocument.fulfilled, (state, action) => {
                // Remove from pending
                state.pendingDocuments = state.pendingDocuments.filter(
                    (d) => d.id !== action.payload.id
                );
                // Update in documents list if present
                const index = state.documents.findIndex((d) => d.id === action.payload.id);
                if (index !== -1) {
                    state.documents[index] = action.payload;
                }
            })
            .addCase(verifyDocument.rejected, (state, action) => {
                state.error = action.payload as string;
            });

        // Reject document
        builder
            .addCase(rejectDocument.pending, (state) => {
                state.error = null;
            })
            .addCase(rejectDocument.fulfilled, (state, action) => {
                // Remove from pending
                state.pendingDocuments = state.pendingDocuments.filter(
                    (d) => d.id !== action.payload
                );
            })
            .addCase(rejectDocument.rejected, (state, action) => {
                state.error = action.payload as string;
            });
    },
});

export const {
    clearDocumentsError,
    resetDocumentsState,
    setSelectedDocument,
    setUploadProgress,
} = documentsSlice.actions;

export default documentsSlice.reducer;
