import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import uiReducer from './slices/uiSlice';
import profileReducer from './slices/profileSlice';
import documentsReducer from './slices/documentsSlice';
import attendanceReducer from './slices/attendanceSlice';
import campsReducer from './slices/campsSlice';
import achievementsReducer from './slices/achievementsSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        ui: uiReducer,
        profile: profileReducer,
        documents: documentsReducer,
        attendance: attendanceReducer,
        camps: campsReducer,
        achievements: achievementsReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                // Ignore these action types for serialization check
                ignoredActions: [
                    'auth/setCredentials',
                    'documents/uploadDocument/pending',
                    'attendance/markSingle/pending',
                ],
            },
        }),
    devTools: import.meta.env.DEV,
});

// Infer types from store
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

