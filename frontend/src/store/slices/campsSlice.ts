import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { campsService } from '../../services';
import {
    Camp,
    CampStatus,
    CampApplication,
    ApplicationStatus,
    CreateCampRequest,
    UpdateCampRequest,
    ApplyForCampRequest,
    ProcessApplicationRequest,
    CampStats,
} from '../../types';

interface CampsState {
    // Camps list
    camps: Camp[];
    campsMeta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    } | null;

    // Single camp
    selectedCamp: Camp | null;
    campStats: CampStats | null;

    // My applications
    myApplications: CampApplication[];
    myApplicationsMeta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    } | null;

    // Camp applications (for ANO/Admin)
    campApplications: CampApplication[];
    campApplicationsMeta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    } | null;

    // Filters
    filters: {
        type?: string;
        status?: CampStatus;
        search?: string;
    };

    // UI state
    isLoading: boolean;
    isSubmitting: boolean;
    error: string | null;
    successMessage: string | null;
}

const initialState: CampsState = {
    camps: [],
    campsMeta: null,
    selectedCamp: null,
    campStats: null,
    myApplications: [],
    myApplicationsMeta: null,
    campApplications: [],
    campApplicationsMeta: null,
    filters: {},
    isLoading: false,
    isSubmitting: false,
    error: null,
    successMessage: null,
};

// Async thunks
export const fetchCamps = createAsyncThunk(
    'camps/fetchCamps',
    async (
        params: {
            page?: number;
            limit?: number;
            type?: string;
            status?: CampStatus;
            search?: string;
        } | undefined,
        { rejectWithValue }
    ) => {
        try {
            const result = await campsService.getCamps(params);
            return result;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to fetch camps');
        }
    }
);

export const fetchCampById = createAsyncThunk(
    'camps/fetchCampById',
    async (campId: string, { rejectWithValue }) => {
        try {
            const camp = await campsService.getCampById(campId);
            return camp;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to fetch camp');
        }
    }
);

export const createCamp = createAsyncThunk(
    'camps/createCamp',
    async (data: CreateCampRequest, { rejectWithValue }) => {
        try {
            const camp = await campsService.createCamp(data);
            return camp;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to create camp');
        }
    }
);

export const updateCamp = createAsyncThunk(
    'camps/updateCamp',
    async ({ campId, data }: { campId: string; data: UpdateCampRequest }, { rejectWithValue }) => {
        try {
            const camp = await campsService.updateCamp(campId, data);
            return camp;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to update camp');
        }
    }
);

export const cancelCamp = createAsyncThunk(
    'camps/cancelCamp',
    async (campId: string, { rejectWithValue }) => {
        try {
            await campsService.cancelCamp(campId);
            return campId;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to cancel camp');
        }
    }
);

export const applyForCamp = createAsyncThunk(
    'camps/applyForCamp',
    async ({ campId, data }: { campId: string; data?: ApplyForCampRequest }, { rejectWithValue }) => {
        try {
            const application = await campsService.applyForCamp(campId, data);
            return application;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to apply for camp');
        }
    }
);

export const fetchMyApplications = createAsyncThunk(
    'camps/fetchMyApplications',
    async (
        params: { page?: number; limit?: number; status?: ApplicationStatus } | undefined,
        { rejectWithValue }
    ) => {
        try {
            const result = await campsService.getMyApplications(params);
            return result;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to fetch applications');
        }
    }
);

export const withdrawApplication = createAsyncThunk(
    'camps/withdrawApplication',
    async (applicationId: string, { rejectWithValue }) => {
        try {
            await campsService.withdrawApplication(applicationId);
            return applicationId;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to withdraw application');
        }
    }
);

export const fetchCampApplications = createAsyncThunk(
    'camps/fetchCampApplications',
    async (
        { campId, params }: { campId: string; params?: { page?: number; limit?: number; status?: ApplicationStatus } },
        { rejectWithValue }
    ) => {
        try {
            const result = await campsService.getCampApplications(campId, params);
            return result;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to fetch camp applications');
        }
    }
);

export const processApplication = createAsyncThunk(
    'camps/processApplication',
    async (
        { applicationId, data }: { applicationId: string; data: ProcessApplicationRequest },
        { rejectWithValue }
    ) => {
        try {
            const application = await campsService.processApplication(applicationId, data);
            return application;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to process application');
        }
    }
);

export const fetchCampStats = createAsyncThunk(
    'camps/fetchCampStats',
    async (campId: string, { rejectWithValue }) => {
        try {
            const stats = await campsService.getCampStats(campId);
            return stats;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to fetch camp statistics');
        }
    }
);

// Slice
const campsSlice = createSlice({
    name: 'camps',
    initialState,
    reducers: {
        setFilters: (state, action: PayloadAction<Partial<CampsState['filters']>>) => {
            state.filters = { ...state.filters, ...action.payload };
        },
        clearFilters: (state) => {
            state.filters = {};
        },
        clearCampsError: (state) => {
            state.error = null;
        },
        clearSuccessMessage: (state) => {
            state.successMessage = null;
        },
        setSelectedCamp: (state, action: PayloadAction<Camp | null>) => {
            state.selectedCamp = action.payload;
        },
        resetCampsState: () => initialState,
    },
    extraReducers: (builder) => {
        // Fetch camps
        builder
            .addCase(fetchCamps.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchCamps.fulfilled, (state, action) => {
                state.isLoading = false;
                state.camps = action.payload.data;
                state.campsMeta = action.payload.meta;
            })
            .addCase(fetchCamps.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload as string;
            });

        // Fetch camp by ID
        builder
            .addCase(fetchCampById.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchCampById.fulfilled, (state, action) => {
                state.isLoading = false;
                state.selectedCamp = action.payload;
            })
            .addCase(fetchCampById.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload as string;
            });

        // Create camp
        builder
            .addCase(createCamp.pending, (state) => {
                state.isSubmitting = true;
                state.error = null;
            })
            .addCase(createCamp.fulfilled, (state, action) => {
                state.isSubmitting = false;
                state.camps.unshift(action.payload);
                state.successMessage = 'Camp created successfully';
            })
            .addCase(createCamp.rejected, (state, action) => {
                state.isSubmitting = false;
                state.error = action.payload as string;
            });

        // Update camp
        builder
            .addCase(updateCamp.pending, (state) => {
                state.isSubmitting = true;
                state.error = null;
            })
            .addCase(updateCamp.fulfilled, (state, action) => {
                state.isSubmitting = false;
                const index = state.camps.findIndex((c) => c.id === action.payload.id);
                if (index !== -1) {
                    state.camps[index] = action.payload;
                }
                if (state.selectedCamp?.id === action.payload.id) {
                    state.selectedCamp = action.payload;
                }
                state.successMessage = 'Camp updated successfully';
            })
            .addCase(updateCamp.rejected, (state, action) => {
                state.isSubmitting = false;
                state.error = action.payload as string;
            });

        // Cancel camp
        builder
            .addCase(cancelCamp.pending, (state) => {
                state.isSubmitting = true;
                state.error = null;
            })
            .addCase(cancelCamp.fulfilled, (state, action) => {
                state.isSubmitting = false;
                const camp = state.camps.find((c) => c.id === action.payload);
                if (camp) {
                    camp.status = CampStatus.CANCELLED;
                }
                state.successMessage = 'Camp cancelled successfully';
            })
            .addCase(cancelCamp.rejected, (state, action) => {
                state.isSubmitting = false;
                state.error = action.payload as string;
            });

        // Apply for camp
        builder
            .addCase(applyForCamp.pending, (state) => {
                state.isSubmitting = true;
                state.error = null;
            })
            .addCase(applyForCamp.fulfilled, (state, action) => {
                state.isSubmitting = false;
                state.myApplications.unshift(action.payload);
                state.successMessage = 'Application submitted successfully';
            })
            .addCase(applyForCamp.rejected, (state, action) => {
                state.isSubmitting = false;
                state.error = action.payload as string;
            });

        // Fetch my applications
        builder
            .addCase(fetchMyApplications.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchMyApplications.fulfilled, (state, action) => {
                state.isLoading = false;
                state.myApplications = action.payload.data;
                state.myApplicationsMeta = action.payload.meta;
            })
            .addCase(fetchMyApplications.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload as string;
            });

        // Withdraw application
        builder
            .addCase(withdrawApplication.pending, (state) => {
                state.isSubmitting = true;
                state.error = null;
            })
            .addCase(withdrawApplication.fulfilled, (state, action) => {
                state.isSubmitting = false;
                state.myApplications = state.myApplications.filter((a) => a.id !== action.payload);
                state.successMessage = 'Application withdrawn successfully';
            })
            .addCase(withdrawApplication.rejected, (state, action) => {
                state.isSubmitting = false;
                state.error = action.payload as string;
            });

        // Fetch camp applications
        builder
            .addCase(fetchCampApplications.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchCampApplications.fulfilled, (state, action) => {
                state.isLoading = false;
                state.campApplications = action.payload.data;
                state.campApplicationsMeta = action.payload.meta;
            })
            .addCase(fetchCampApplications.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload as string;
            });

        // Process application
        builder
            .addCase(processApplication.pending, (state) => {
                state.isSubmitting = true;
                state.error = null;
            })
            .addCase(processApplication.fulfilled, (state, action) => {
                state.isSubmitting = false;
                const index = state.campApplications.findIndex((a) => a.id === action.payload.id);
                if (index !== -1) {
                    state.campApplications[index] = action.payload;
                }
                state.successMessage = 'Application processed successfully';
            })
            .addCase(processApplication.rejected, (state, action) => {
                state.isSubmitting = false;
                state.error = action.payload as string;
            });

        // Fetch camp stats
        builder
            .addCase(fetchCampStats.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchCampStats.fulfilled, (state, action) => {
                state.isLoading = false;
                state.campStats = action.payload;
            })
            .addCase(fetchCampStats.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload as string;
            });
    },
});

export const {
    setFilters,
    clearFilters,
    clearCampsError,
    clearSuccessMessage,
    setSelectedCamp,
    resetCampsState,
} = campsSlice.actions;

export default campsSlice.reducer;
