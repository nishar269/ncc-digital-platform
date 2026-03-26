import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setCredentials, setLoading, logout } from '../../store/slices/authSlice';
import { apiClient, getStoredToken } from '../../services/api.service';
import { User } from '../../types';
import { Loader2 } from 'lucide-react';

export default function AuthWrapper({ children }: { children: React.ReactNode }) {
    const dispatch = useAppDispatch();
    const { isAuthenticated, user: reduxUser } = useAppSelector((state) => state.auth);
    const [isInitializing, setIsInitializing] = useState(true);

    useEffect(() => {
        const initAuth = async () => {
            const token = getStoredToken();

            if (token && !reduxUser) {
                // There's a stored token, try to fetch the user profile
                dispatch(setLoading(true));
                try {
                    const response = await apiClient.get<{ user: User }>('/auth/me');
                    if (response.user) {
                        dispatch(setCredentials({ user: response.user }));
                    }
                } catch (error: any) {
                    console.error('Session expired or invalid:', error);
                    // Token is invalid, clear it
                    dispatch(logout());
                } finally {
                    dispatch(setLoading(false));
                }
            }

            setIsInitializing(false);
        };

        initAuth();
    }, []);

    // Show a global loading spinner while initializing
    if (isInitializing) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[hsl(var(--color-background))]">
                <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-[hsl(var(--color-primary))] mx-auto mb-4" />
                    <p className="text-[hsl(var(--color-muted-foreground))]">
                        Initializing...
                    </p>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}
