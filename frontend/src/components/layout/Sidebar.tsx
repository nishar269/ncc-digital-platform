import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Shield, Home, Users, Calendar, ClipboardList, Bell, Settings, FileText, Tent, Trophy, Image, AlertTriangle, Heart, BarChart3, Bot, Book, LogOut, ChevronRight, X } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { toggleSidebar, setSidebarOpen } from '../../store/slices/uiSlice';
import { logout } from '../../store/slices/authSlice';
import { removeStoredToken } from '../../services/api.service';
import { UserRole, RoleDisplayNames } from '../../types';
import { useEffect, useState } from 'react';
import { notificationsService } from '../../services';

interface NavItem {
    label: string;
    icon: React.ReactNode;
    href: string;
    roles?: UserRole[];
    badgeKey?: string; // key to look up dynamic badge count
}

const navigation: NavItem[] = [
    { label: 'Dashboard', icon: <Home className="w-5 h-5" />, href: '/dashboard' },
    {
        label: 'Cadets',
        icon: <Users className="w-5 h-5" />,
        href: '/cadets',
        roles: [UserRole.SUPER_ADMIN, UserRole.ANO, UserRole.SENIOR_CADET],
    },
    { label: 'Attendance', icon: <ClipboardList className="w-5 h-5" />, href: '/attendance' },
    { label: 'Documents', icon: <FileText className="w-5 h-5" />, href: '/documents' },
    { label: 'Camps', icon: <Tent className="w-5 h-5" />, href: '/camps' },
    { label: 'Achievements', icon: <Trophy className="w-5 h-5" />, href: '/achievements' },
    { label: 'Gallery', icon: <Image className="w-5 h-5" />, href: '/gallery' },
    { label: 'Calendar', icon: <Calendar className="w-5 h-5" />, href: '/calendar' },
    { label: 'Announcements', icon: <Bell className="w-5 h-5" />, href: '/announcements', badgeKey: 'unreadNotifications' },
    { label: 'Medical', icon: <Heart className="w-5 h-5" />, href: '/medical' },
    {
        label: 'Disciplinary',
        icon: <AlertTriangle className="w-5 h-5" />,
        href: '/disciplinary',
        roles: [UserRole.SUPER_ADMIN, UserRole.ANO],
    },
    {
        label: 'Reports',
        icon: <BarChart3 className="w-5 h-5" />,
        href: '/reports',
        roles: [UserRole.SUPER_ADMIN, UserRole.ANO],
    },
    { label: 'Shaurya AI', icon: <Bot className="w-5 h-5" />, href: '/ai-bot' },
    { label: 'NCC Handbook', icon: <Book className="w-5 h-5" />, href: '/handbook' },
    {
        label: 'Analytics',
        icon: <BarChart3 className="w-5 h-5" />,
        href: '/analytics',
        roles: [UserRole.SUPER_ADMIN],
    },
    {
        label: 'Settings',
        icon: <Settings className="w-5 h-5" />,
        href: '/settings',
        roles: [UserRole.SUPER_ADMIN, UserRole.ANO],
    },
];

export default function Sidebar() {
    const dispatch = useAppDispatch();
    const location = useLocation();
    const navigate = useNavigate();
    const { isSidebarOpen } = useAppSelector((state) => state.ui);
    const { user } = useAppSelector((state) => state.auth);

    const [badgeCounts, setBadgeCounts] = useState<Record<string, number>>({});

    // Close sidebar by default on mount
    useEffect(() => {
        dispatch(setSidebarOpen(false));
    }, []);

    // Close sidebar when route changes
    useEffect(() => {
        dispatch(setSidebarOpen(false));
    }, [location.pathname, dispatch]);

    // Fetch unread notification count dynamically
    useEffect(() => {
        const fetchUnreadCount = async () => {
            try {
                const result = await notificationsService.getUnreadCount();
                setBadgeCounts((prev) => ({
                    ...prev,
                    unreadNotifications: result.count,
                }));
            } catch (error) {
                // Silently fail — badge just won't show
            }
        };

        if (user) {
            fetchUnreadCount();
            // Refresh every 60 seconds
            const interval = setInterval(fetchUnreadCount, 60000);
            return () => clearInterval(interval);
        }
    }, [user]);

    const filteredNav = navigation.filter(
        (item) => !item.roles || (user && item.roles.includes(user.role))
    );

    const handleLogout = () => {
        dispatch(setSidebarOpen(false));
        removeStoredToken();
        dispatch(logout());
        navigate('/login');
    };

    const isActive = (href: string) => {
        if (href === '/dashboard') {
            return location.pathname === '/dashboard' || location.pathname === '/';
        }
        return location.pathname.startsWith(href);
    };

    const handleNavClick = () => {
        dispatch(setSidebarOpen(false));
    };

    return (
        <>
            {/* Overlay - Always show when sidebar is open */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 animate-fade-in"
                    onClick={() => dispatch(setSidebarOpen(false))}
                />
            )}

            {/* Sidebar Drawer - slides in from left when open */}
            <aside
                className={`fixed top-0 left-0 h-full bg-[hsl(var(--color-card))] border-r border-[hsl(var(--color-border))] z-50 transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    } w-64 shadow-2xl`}
            >
                {/* Header with Close Button */}
                <div className="h-16 flex items-center justify-between px-5 border-b border-[hsl(var(--color-border))] bg-gradient-to-r from-[hsl(var(--color-primary)/0.1)] to-transparent">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 gradient-primary rounded-lg flex items-center justify-center shadow-lg shadow-[hsl(var(--color-primary)/0.3)]">
                            <Shield className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h1 className="font-bold text-lg text-[hsl(var(--color-foreground))]">NCC Digital</h1>
                        </div>
                    </div>
                    <button
                        onClick={() => dispatch(setSidebarOpen(false))}
                        className="p-2 rounded-lg hover:bg-[hsl(var(--color-muted))] transition-colors"
                        aria-label="Close menu"
                    >
                        <X className="w-5 h-5 text-[hsl(var(--color-muted-foreground))]" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-200px)] scrollbar-thin">
                    {filteredNav.map((item) => {
                        const active = isActive(item.href);
                        const badgeCount = item.badgeKey ? badgeCounts[item.badgeKey] : undefined;
                        return (
                            <Link
                                key={item.href}
                                to={item.href}
                                className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 relative ${active
                                    ? 'bg-gradient-to-r from-[hsl(var(--color-primary))] to-[hsl(var(--color-primary-dark))] text-white shadow-lg shadow-[hsl(var(--color-primary)/0.3)]'
                                    : 'text-[hsl(var(--color-muted-foreground))] hover:bg-[hsl(var(--color-muted))] hover:text-[hsl(var(--color-foreground))]'
                                    }`}
                                onClick={handleNavClick}
                            >
                                <span className={`${active ? 'text-white' : 'group-hover:scale-110'} transition-transform duration-200`}>
                                    {item.icon}
                                </span>
                                <span className="font-medium flex-1">{item.label}</span>
                                {badgeCount && badgeCount > 0 && (
                                    <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${active
                                        ? 'bg-white/20 text-white'
                                        : 'bg-[hsl(var(--color-error))] text-white'
                                        }`}>
                                        {badgeCount > 99 ? '99+' : badgeCount}
                                    </span>
                                )}
                                {active && (
                                    <ChevronRight className="w-4 h-4 text-white/70" />
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* User Profile */}
                <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-[hsl(var(--color-border))] bg-[hsl(var(--color-card))]">
                    {user && (
                        <div className="flex items-center gap-3 mb-3 p-2 rounded-xl bg-[hsl(var(--color-muted)/0.5)]">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[hsl(var(--color-primary))] to-[hsl(var(--color-primary-dark))] flex items-center justify-center text-white font-semibold shadow-md">
                                {user.firstName[0]}{user.lastName[0]}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-sm truncate text-[hsl(var(--color-foreground))]">
                                    {user.firstName} {user.lastName}
                                </p>
                                <p className="text-xs text-[hsl(var(--color-muted-foreground))] truncate">
                                    {RoleDisplayNames[user.role]}
                                </p>
                            </div>
                        </div>
                    )}
                    <button
                        onClick={handleLogout}
                        className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-[hsl(var(--color-border))] text-[hsl(var(--color-muted-foreground))] hover:bg-[hsl(var(--color-error)/0.1)] hover:text-[hsl(var(--color-error))] hover:border-[hsl(var(--color-error)/0.3)] transition-all duration-200"
                    >
                        <LogOut className="w-4 h-4" />
                        <span className="font-medium text-sm">Sign Out</span>
                    </button>
                </div>
            </aside>
        </>
    );
}
