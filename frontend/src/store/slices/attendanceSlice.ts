import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { attendanceService } from '../../services';
import { offlineDB, generateLocalId } from '../../utils/offlineDB';
import {
    AttendanceRecord,
    AttendanceType,
    AttendanceStatus,
    AttendanceMarkingData,
    AttendanceStats,
    BulkMarkAttendanceRequest,
    BulkAttendanceResult,
    MarkAttendanceRequest,
    OfflineAttendanceRecord,
    CadetWithAttendance,
} from '../../types';

interface AttendanceState {
    // My attendance
    myAttendance: AttendanceRecord[];
    myAttendanceMeta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
    } | null;
    myStats: AttendanceStats | null;

    // Marking page
    markingData: AttendanceMarkingData | null;
    selectedDate: string;
    selectedType: AttendanceType;

    // Offline support
    offlineCount: number;
    isSyncing: boolean;
    lastSyncTime: string | null;

    // UI state
    isLoading: boolean;
    isMarking: boolean;
    error: string | null;
    successMessage: string | null;
}

const initialState: AttendanceState = {
    myAttendance: [],
    myAttendanceMeta: null,
    myStats: null,
    markingData: null,
    selectedDate: new Date().toISOString().split('T')[0],
    selectedType: AttendanceType.MORNING,
    offlineCount: 0,
    isSyncing: false,
    lastSyncTime: null,
    isLoading: false,
    isMarking: false,
    error: null,
    successMessage: null,
};

// Async thunks
export const fetchMyAttendance = createAsyncThunk(
    'attendance/fetchMyAttendance',
    async (
        params: {
            page?: number;
            limit?: number;
            type?: AttendanceType;
            startDate?: string;
            endDate?: string;
        } | undefined,
        { rejectWithValue }
    ) => {
        try {
            const result = await attendanceService.getMyAttendance(params);
            return result;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to fetch attendance');
        }
    }
);

export const fetchMyStats = createAsyncThunk(
    'attendance/fetchMyStats',
    async (year: number | undefined, { rejectWithValue }) => {
        try {
            const stats = await attendanceService.getMyStats(year);
            return stats;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to fetch statistics');
        }
    }
);

export const fetchMarkingData = createAsyncThunk(
    'attendance/fetchMarkingData',
    async (
        { date, type }: { date: string; type: AttendanceType },
        { rejectWithValue }
    ) => {
        try {
            const data = await attendanceService.getAttendanceForDate(date, type);
            return data;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to fetch marking data');
        }
    }
);

export const markSingleAttendance = createAsyncThunk(
    'attendance/markSingle',
    async (data: MarkAttendanceRequest, { rejectWithValue, getState }) => {
        try {
            // Check if online
            if (navigator.onLine) {
                const result = await attendanceService.markAttendance(data);
                return { record: result, isOffline: false };
            } else {
                // Save offline
                const offlineRecord: OfflineAttendanceRecord = {
                    ...data,
                    localId: generateLocalId(),
                    isSynced: false,
                    createdAt: new Date().toISOString(),
                };
                await offlineDB.saveAttendance(offlineRecord);
                return { record: offlineRecord, isOffline: true };
            }
        } catch (error: any) {
            // If network error, save offline
            if (error.message?.includes('fetch') || error.message?.includes('network')) {
                const offlineRecord: OfflineAttendanceRecord = {
                    ...data,
                    localId: generateLocalId(),
                    isSynced: false,
                    createdAt: new Date().toISOString(),
                };
                await offlineDB.saveAttendance(offlineRecord);
                return { record: offlineRecord, isOffline: true };
            }
            return rejectWithValue(error.message || 'Failed to mark attendance');
        }
    }
);

export const bulkMarkAttendance = createAsyncThunk(
    'attendance/bulkMark',
    async (data: BulkMarkAttendanceRequest, { rejectWithValue }) => {
        try {
            if (navigator.onLine) {
                const result = await attendanceService.bulkMarkAttendance(data);
                return { result, isOffline: false };
            } else {
                // Save all as offline
                const offlineRecords: OfflineAttendanceRecord[] = data.attendances.map(
                    (item) => ({
                        userId: item.userId,
                        date: data.date,
                        type: data.type,
                        status: item.status,
                        remarks: item.remarks,
                        drillType: data.drillType,
                        localId: generateLocalId(),
                        isSynced: false,
                        createdAt: new Date().toISOString(),
                    })
                );
                await offlineDB.saveMultipleAttendances(offlineRecords);
                return {
                    result: {
                        success: offlineRecords.length,
                        failed: 0,
                        duplicates: 0,
                        errors: [],
                    } as BulkAttendanceResult,
                    isOffline: true,
                };
            }
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to mark attendance');
        }
    }
);

export const syncOfflineAttendance = createAsyncThunk(
    'attendance/syncOffline',
    async (_, { rejectWithValue }) => {
        try {
            const unsyncedRecords = await offlineDB.getUnsyncedRecords();

            if (unsyncedRecords.length === 0) {
                return { synced: 0, skipped: 0, failed: 0 };
            }

            const result = await attendanceService.syncOfflineAttendance({
                records: unsyncedRecords.map((r) => ({
                    userId: r.userId,
                    date: r.date,
                    type: r.type,
                    status: r.status,
                    remarks: r.remarks,
                    drillType: r.drillType,
                    instructorId: r.instructorId,
                })),
                syncTimestamp: new Date().toISOString(),
            });

            // Mark as synced
            const localIds = unsyncedRecords.map((r) => r.localId);
            await offlineDB.markAsSynced(localIds);

            // Cleanup old synced records
            await offlineDB.cleanupSyncedRecords(7);

            return result;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Failed to sync offline attendance');
        }
    }
);

export const checkOfflineCount = createAsyncThunk(
    'attendance/checkOfflineCount',
    async () => {
        const count = await offlineDB.getUnsyncedCount();
        return count;
    }
);

// Slice
const attendanceSlice = createSlice({
    name: 'attendance',
    initialState,
    reducers: {
        setSelectedDate: (state, action: PayloadAction<string>) => {
            state.selectedDate = action.payload;
        },
        setSelectedType: (state, action: PayloadAction<AttendanceType>) => {
            state.selectedType = action.payload;
        },
        clearAttendanceError: (state) => {
            state.error = null;
        },
        clearSuccessMessage: (state) => {
            state.successMessage = null;
        },
        resetAttendanceState: () => initialState,
        updateCadetAttendance: (
            state,
            action: PayloadAction<{
                cadetId: string;
                status: AttendanceStatus;
            }>
        ) => {
            if (state.markingData) {
                const cadet = state.markingData.cadets.find(
                    (c) => c.id === action.payload.cadetId
                );
                if (cadet && cadet.attendance) {
                    cadet.attendance.status = action.payload.status;
                }
            }
        },
    },
    extraReducers: (builder) => {
        // Fetch my attendance
        builder
            .addCase(fetchMyAttendance.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchMyAttendance.fulfilled, (state, action) => {
                state.isLoading = false;
                state.myAttendance = action.payload.data;
                state.myAttendanceMeta = action.payload.meta;
            })
            .addCase(fetchMyAttendance.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload as string;
            });

        // Fetch my stats
        builder
            .addCase(fetchMyStats.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchMyStats.fulfilled, (state, action) => {
                state.isLoading = false;
                state.myStats = action.payload;
            })
            .addCase(fetchMyStats.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload as string;
            });

        // Fetch marking data
        builder
            .addCase(fetchMarkingData.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchMarkingData.fulfilled, (state, action) => {
                state.isLoading = false;
                state.markingData = action.payload;
            })
            .addCase(fetchMarkingData.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload as string;
            });

        // Mark single attendance
        builder
            .addCase(markSingleAttendance.pending, (state) => {
                state.isMarking = true;
                state.error = null;
            })
            .addCase(markSingleAttendance.fulfilled, (state, action) => {
                state.isMarking = false;
                if (action.payload.isOffline) {
                    state.offlineCount++;
                    state.successMessage = 'Attendance saved offline. Will sync when online.';
                } else {
                    state.successMessage = 'Attendance marked successfully';
                }
            })
            .addCase(markSingleAttendance.rejected, (state, action) => {
                state.isMarking = false;
                state.error = action.payload as string;
            });

        // Bulk mark attendance
        builder
            .addCase(bulkMarkAttendance.pending, (state) => {
                state.isMarking = true;
                state.error = null;
            })
            .addCase(bulkMarkAttendance.fulfilled, (state, action) => {
                state.isMarking = false;
                const { result, isOffline } = action.payload;
                if (isOffline) {
                    state.offlineCount += result.success;
                    state.successMessage = `${result.success} records saved offline. Will sync when online.`;
                } else {
                    state.successMessage = `${result.success} marked, ${result.duplicates} skipped, ${result.failed} failed`;
                }
            })
            .addCase(bulkMarkAttendance.rejected, (state, action) => {
                state.isMarking = false;
                state.error = action.payload as string;
            });

        // Sync offline attendance
        builder
            .addCase(syncOfflineAttendance.pending, (state) => {
                state.isSyncing = true;
                state.error = null;
            })
            .addCase(syncOfflineAttendance.fulfilled, (state, action) => {
                state.isSyncing = false;
                state.offlineCount = 0;
                state.lastSyncTime = new Date().toISOString();
                state.successMessage = `Synced ${action.payload.synced} records`;
            })
            .addCase(syncOfflineAttendance.rejected, (state, action) => {
                state.isSyncing = false;
                state.error = action.payload as string;
            });

        // Check offline count
        builder.addCase(checkOfflineCount.fulfilled, (state, action) => {
            state.offlineCount = action.payload;
        });
    },
});

export const {
    setSelectedDate,
    setSelectedType,
    clearAttendanceError,
    clearSuccessMessage,
    resetAttendanceState,
    updateCadetAttendance,
} = attendanceSlice.actions;

export default attendanceSlice.reducer;
