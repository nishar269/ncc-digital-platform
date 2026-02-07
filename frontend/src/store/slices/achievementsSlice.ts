import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
    Achievement,
    CreateAchievementRequest,
    UpdateAchievementRequest,
    AchievementStats,
    AchievementType,
} from '../../types';
import { achievementsService } from '../../services';

interface AchievementsState {
    achievements: Achievement[];
    recentAchievements: Achievement[];
    selectedAchievement: Achievement | null;
    stats: AchievementStats | null;
    loading: boolean;
    error: string | null;
    pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
    filters: {
        type?: AchievementType;
        userId?: string;
        startDate?: string;
        endDate?: string;
    };
}

const initialState: AchievementsState = {
    achievements: [],
    recentAchievements: [],
    selectedAchievement: null,
    stats: null,
    loading: false,
    error: null,
    pagination: {
        total: 0,
        page: 1,
        limit: 12,
        totalPages: 0,
    },
    filters: {},
};

// Async thunks
export const fetchAchievements = createAsyncThunk(
    'achievements/fetchAchievements',
    async (params: { page?: number; limit?: number; type?: string; userId?: string } = {}, { getState, rejectWithValue }) => {
        try {
            const state = getState() as { achievements: AchievementsState };
            const { filters, pagination } = state.achievements;
            const response = await achievementsService.getAchievements({
                page: params.page || pagination.page,
                limit: params.limit || pagination.limit,
                type: params.type || filters.type,
                userId: params.userId || filters.userId,
                startDate: filters.startDate,
                endDate: filters.endDate,
            });
            return response;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to fetch achievements');
        }
    }
);

export const fetchRecentAchievements = createAsyncThunk(
    'achievements/fetchRecentAchievements',
    async (limit: number | undefined, { rejectWithValue }) => {
        try {
            return await achievementsService.getRecentAchievements(limit || 10);
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to fetch recent achievements');
        }
    }
);

export const fetchAchievementStats = createAsyncThunk(
    'achievements/fetchAchievementStats',
    async (userId: string | undefined, { rejectWithValue }) => {
        try {
            return await achievementsService.getAchievementStats(userId);
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to fetch achievement stats');
        }
    }
);

export const fetchAchievementById = createAsyncThunk(
    'achievements/fetchAchievementById',
    async (id: string, { rejectWithValue }) => {
        try {
            return await achievementsService.getAchievementById(id);
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to fetch achievement');
        }
    }
);

export const createAchievement = createAsyncThunk(
    'achievements/createAchievement',
    async (data: CreateAchievementRequest, { rejectWithValue }) => {
        try {
            return await achievementsService.createAchievement(data);
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to create achievement');
        }
    }
);

export const updateAchievement = createAsyncThunk(
    'achievements/updateAchievement',
    async ({ id, data }: { id: string; data: UpdateAchievementRequest }, { rejectWithValue }) => {
        try {
            return await achievementsService.updateAchievement(id, data);
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to update achievement');
        }
    }
);

export const deleteAchievement = createAsyncThunk(
    'achievements/deleteAchievement',
    async (id: string, { rejectWithValue }) => {
        try {
            await achievementsService.deleteAchievement(id);
            return id;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to delete achievement');
        }
    }
);

const achievementsSlice = createSlice({
    name: 'achievements',
    initialState,
    reducers: {
        setFilters: (state, action: PayloadAction<Partial<AchievementsState['filters']>>) => {
            state.filters = { ...state.filters, ...action.payload };
            state.pagination.page = 1;
        },
        clearFilters: (state) => {
            state.filters = {};
            state.pagination.page = 1;
        },
        setPage: (state, action: PayloadAction<number>) => {
            state.pagination.page = action.payload;
        },
        clearSelectedAchievement: (state) => {
            state.selectedAchievement = null;
        },
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        // Fetch achievements
        builder
            .addCase(fetchAchievements.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchAchievements.fulfilled, (state, action) => {
                state.loading = false;
                state.achievements = action.payload.data;
                state.pagination = action.payload.meta;
            })
            .addCase(fetchAchievements.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });

        // Fetch recent achievements
        builder
            .addCase(fetchRecentAchievements.fulfilled, (state, action) => {
                state.recentAchievements = action.payload;
            });

        // Fetch stats
        builder
            .addCase(fetchAchievementStats.fulfilled, (state, action) => {
                state.stats = action.payload;
            });

        // Fetch by ID
        builder
            .addCase(fetchAchievementById.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchAchievementById.fulfilled, (state, action) => {
                state.loading = false;
                state.selectedAchievement = action.payload;
            })
            .addCase(fetchAchievementById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });

        // Create
        builder
            .addCase(createAchievement.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createAchievement.fulfilled, (state, action) => {
                state.loading = false;
                state.achievements.unshift(action.payload);
            })
            .addCase(createAchievement.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });

        // Update
        builder
            .addCase(updateAchievement.pending, (state) => {
                state.loading = true;
            })
            .addCase(updateAchievement.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.achievements.findIndex(a => a.id === action.payload.id);
                if (index !== -1) {
                    state.achievements[index] = action.payload;
                }
                if (state.selectedAchievement?.id === action.payload.id) {
                    state.selectedAchievement = action.payload;
                }
            })
            .addCase(updateAchievement.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });

        // Delete
        builder
            .addCase(deleteAchievement.pending, (state) => {
                state.loading = true;
            })
            .addCase(deleteAchievement.fulfilled, (state, action) => {
                state.loading = false;
                state.achievements = state.achievements.filter(a => a.id !== action.payload);
            })
            .addCase(deleteAchievement.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });
    },
});

export const {
    setFilters,
    clearFilters,
    setPage,
    clearSelectedAchievement,
    clearError,
} = achievementsSlice.actions;

export default achievementsSlice.reducer;
