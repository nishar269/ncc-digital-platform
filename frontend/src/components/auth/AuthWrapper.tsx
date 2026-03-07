import { useEffect, useState } from 'react';
import { useAuth, useUser } from '@clerk/clerk-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setCredentials, setLoading, logout } from '../../store/slices/authSlice';
import { apiClient } from '../../services/api.service';
import { User } from '../../types';
import { Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function AuthWrapper({ children }: { children: React.ReactNode }) {
    const { isLoaded, isSignedIn, getToken } = useAuth();
    const { user: clerkUser } = useUser();
    const dispatch = useAppDispatch();
    const { isAuthenticated, user: reduxUser } = useAppSelector((state) => state.auth);
    const [isSyncing, setIsSyncing] = useState(false);

    useEffect(() => {
        const syncUser = async () => {
            if (!isLoaded) return;

            if (isSignedIn && clerkUser) {
                // User is signed in to Clerk, but not synced to our Redux store yet
                // Or maybe they switched accounts
                setIsSyncing(true);
                dispatch(setLoading(true));

                try {
                    // Fetch user from our backend via ClerkAuthGuard
                    const response = await apiClient.get<{ user: User }>('/auth/me');
                    
                    if (response.user) {
                        dispatch(setCredentials({ user: response.user }));
                    }
                } catch (error: any) {
                    console.error('Error syncing user:', error);
                    // Don't auto-logout from Clerk here, as they might just need to complete their profile
                    if (error.status !== 404 && error.status !== 401) {
                         toast.error('Failed to synchronize user data');
                    }
                } finally {
                    setIsSyncing(false);
                    dispatch(setLoading(false));
                }
            } else if (!isSignedIn && isAuthenticated) {
                // User signed out from Clerk, clear Redux
                dispatch(logout());
            }
        };

        syncUser();
    }, [isLoaded, isSignedIn, clerkUser, dispatch, getToken]);

    // Show a global loading spinner while Clerk initializes or while doing the initial sync
    if (!isLoaded || (isSignedIn && !reduxUser && isSyncing)) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[hsl(var(--color-background))]">
                <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-[hsl(var(--color-primary))] mx-auto mb-4" />
                    <p className="text-[hsl(var(--color-muted-foreground))]">
                        {!isLoaded ? 'Initializing authentication...' : 'Synchronizing profile...'}
                    </p>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}
