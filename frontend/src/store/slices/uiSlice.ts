import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface Notification {
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
    title?: string;
    duration?: number;
}

interface UIState {
    isSidebarOpen: boolean;
    isMobile: boolean;
    theme: 'light' | 'dark' | 'system';
    notifications: Notification[];
    isPageLoading: boolean;
}

const initialState: UIState = {
    isSidebarOpen: true,
    isMobile: window.innerWidth < 768,
    theme: (localStorage.getItem('theme') as UIState['theme']) || 'system',
    notifications: [],
    isPageLoading: false,
};

const uiSlice = createSlice({
    name: 'ui',
    initialState,
    reducers: {
        toggleSidebar: (state) => {
            state.isSidebarOpen = !state.isSidebarOpen;
        },

        setSidebarOpen: (state, action: PayloadAction<boolean>) => {
            state.isSidebarOpen = action.payload;
        },

        setMobile: (state, action: PayloadAction<boolean>) => {
            state.isMobile = action.payload;
            // Auto-close sidebar on mobile
            if (action.payload) {
                state.isSidebarOpen = false;
            }
        },

        setTheme: (state, action: PayloadAction<UIState['theme']>) => {
            state.theme = action.payload;
            localStorage.setItem('theme', action.payload);

            // Apply theme to document
            const root = document.documentElement;
            if (action.payload === 'dark') {
                root.classList.add('dark');
            } else if (action.payload === 'light') {
                root.classList.remove('dark');
            } else {
                // System preference
                if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
                    root.classList.add('dark');
                } else {
                    root.classList.remove('dark');
                }
            }
        },

        addNotification: (state, action: PayloadAction<Omit<Notification, 'id'>>) => {
            const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            state.notifications.push({ ...action.payload, id });
        },

        removeNotification: (state, action: PayloadAction<string>) => {
            state.notifications = state.notifications.filter(
                (n) => n.id !== action.payload
            );
        },

        clearNotifications: (state) => {
            state.notifications = [];
        },

        setPageLoading: (state, action: PayloadAction<boolean>) => {
            state.isPageLoading = action.payload;
        },
    },
});

export const {
    toggleSidebar,
    setSidebarOpen,
    setMobile,
    setTheme,
    addNotification,
    removeNotification,
    clearNotifications,
    setPageLoading,
} = uiSlice.actions;

export default uiSlice.reducer;
