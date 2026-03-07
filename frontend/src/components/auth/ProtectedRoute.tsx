import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import { useAppSelector } from '../../store/hooks';
import { UserRole } from '../../types';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
    children: ReactNode;
    allowedRoles?: UserRole[];
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
    const { isLoaded, isSignedIn } = useAuth();
    const { user } = useAppSelector((state) => state.auth);
    const location = useLocation();

    // Show loading state while Clerk is initializing
    if (!isLoaded) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[hsl(var(--color-background))]">
                <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-[hsl(var(--color-primary))] mx-auto mb-4" />
                    <p className="text-[hsl(var(--color-muted-foreground))]">Authenticating...</p>
                </div>
            </div>
        );
    }

    // Not authenticated in Clerk - redirect to login
    if (!isSignedIn) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Check role permissions based on custom Redux user state
    if (allowedRoles && user && !allowedRoles.includes(user.role)) {
        return <Navigate to="/unauthorized" replace />;
    }

    // Require completed profile for dashboard and other protected routes
    if (user && !user.regimentalNumber && location.pathname !== '/complete-profile') {
        return <Navigate to="/complete-profile" replace />;
    }

    return <>{children}</>;
}
