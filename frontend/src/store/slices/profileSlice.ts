import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { profileService } from '../../services';
import {
    UserProfile,
    UpdateProfileRequest,
    UpdateCadetProfileRequest,
    UpdateMedicalInfoRequest,
    EditsRemainingResponse,
} from '../../types';

interface ProfileState {
    profile: UserProfile | null;
    editsRemaining: EditsRemainingResponse | null;
    isLoading: boolean;
    isUpdating: boolean;
    error: string | null;
}

const initialState: ProfileState = {
    profile: null,
    editsRemaining: null,
    isLoading: false,
    isUpdating: false,
    error: null,
};

// Async thunks
export const fetchMyProfile = createAsyncThunk(
    'profile/fetchMyProfile',
    async (_, { rejectWithValue }) => {
        try {
            const profile = await profileService.getMyProfile();
            return profile;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to fetch profile');
        }
    }
);

export const fetchEditsRemaining = createAsyncThunk(
    'profile/fetchEditsRemaining',
    async (_, { rejectWithValue }) => {
        try {
            const edits = await profileService.getRemainingEdits();
            return edits;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to fetch edits remaining');
        }
    }
);

export const updateProfile = createAsyncThunk(
    'profile/updateProfile',
    async (data: UpdateProfileRequest, { rejectWithValue }) => {
        try {
            const profile = await profileService.updateMyProfile(data);
            return profile;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to update profile');
        }
    }
);

export const updateCadetProfile = createAsyncThunk(
    'profile/updateCadetProfile',
    async (data: UpdateCadetProfileRequest, { rejectWithValue }) => {
        try {
            const cadetProfile = await profileService.updateCadetProfile(data);
            return cadetProfile;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to update cadet profile');
        }
    }
);

export const updateMedicalInfo = createAsyncThunk(
    'profile/updateMedicalInfo',
    async (data: UpdateMedicalInfoRequest, { rejectWithValue }) => {
        try {
            await profileService.updateMyMedicalInfo(data);
            // Refetch profile to get updated medical info
            const profile = await profileService.getMyProfile();
            return profile;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to update medical info');
        }
    }
);

export const acknowledgeConductCode = createAsyncThunk(
    'profile/acknowledgeConductCode',
    async (_, { rejectWithValue }) => {
        try {
            await profileService.acknowledgeConductCode();
            // Refetch profile to get updated conduct status
            const profile = await profileService.getMyProfile();
            return profile;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to acknowledge conduct code');
        }
    }
);

// Slice
const profileSlice = createSlice({
    name: 'profile',
    initialState,
    reducers: {
        clearProfileError: (state) => {
            state.error = null;
        },
        resetProfileState: () => initialState,
        updateProfileImage: (state, action: PayloadAction<string>) => {
            if (state.profile) {
                state.profile.profileImage = action.payload;
            }
        },
    },
    extraReducers: (builder) => {
        // Fetch my profile
        builder
            .addCase(fetchMyProfile.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchMyProfile.fulfilled, (state, action) => {
                state.isLoading = false;
                state.profile = action.payload;
            })
            .addCase(fetchMyProfile.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload as string;
            });

        // Fetch edits remaining
        builder
            .addCase(fetchEditsRemaining.pending, (state) => {
                state.error = null;
            })
            .addCase(fetchEditsRemaining.fulfilled, (state, action) => {
                state.editsRemaining = action.payload;
            })
            .addCase(fetchEditsRemaining.rejected, (state, action) => {
                state.error = action.payload as string;
            });

        // Update profile
        builder
            .addCase(updateProfile.pending, (state) => {
                state.isUpdating = true;
                state.error = null;
            })
            .addCase(updateProfile.fulfilled, (state, action) => {
                state.isUpdating = false;
                state.profile = action.payload;
                // Decrement remaining edits
                if (state.editsRemaining && !state.editsRemaining.unlimited) {
                    state.editsRemaining.remainingEdits = Math.max(
                        0,
                        state.editsRemaining.remainingEdits - 1
                    );
                }
            })
            .addCase(updateProfile.rejected, (state, action) => {
                state.isUpdating = false;
                state.error = action.payload as string;
            });

        // Update cadet profile
        builder
            .addCase(updateCadetProfile.pending, (state) => {
                state.isUpdating = true;
                state.error = null;
            })
            .addCase(updateCadetProfile.fulfilled, (state, action) => {
                state.isUpdating = false;
                if (state.profile) {
                    state.profile.cadetProfile = action.payload;
                }
                // Decrement remaining edits
                if (state.editsRemaining && !state.editsRemaining.unlimited) {
                    state.editsRemaining.remainingEdits = Math.max(
                        0,
                        state.editsRemaining.remainingEdits - 1
                    );
                }
            })
            .addCase(updateCadetProfile.rejected, (state, action) => {
                state.isUpdating = false;
                state.error = action.payload as string;
            });

        // Update medical info
        builder
            .addCase(updateMedicalInfo.pending, (state) => {
                state.isUpdating = true;
                state.error = null;
            })
            .addCase(updateMedicalInfo.fulfilled, (state, action) => {
                state.isUpdating = false;
                state.profile = action.payload;
            })
            .addCase(updateMedicalInfo.rejected, (state, action) => {
                state.isUpdating = false;
                state.error = action.payload as string;
            });

        // Acknowledge conduct code
        builder
            .addCase(acknowledgeConductCode.pending, (state) => {
                state.isUpdating = true;
                state.error = null;
            })
            .addCase(acknowledgeConductCode.fulfilled, (state, action) => {
                state.isUpdating = false;
                state.profile = action.payload;
            })
            .addCase(acknowledgeConductCode.rejected, (state, action) => {
                state.isUpdating = false;
                state.error = action.payload as string;
            });
    },
});

export const { clearProfileError, resetProfileState, updateProfileImage } = profileSlice.actions;
export default profileSlice.reducer;
