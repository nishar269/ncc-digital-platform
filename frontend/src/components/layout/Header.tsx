import { Menu, Bell, Search, Moon, Sun, X, Sparkles } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { toggleSidebar, setTheme } from '../../store/slices/uiSlice';
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsService } from '../../services/notifications.service';

export default function Header() {
    const dispatch = useAppDispatch();
    const location = useLocation();
    const { theme } = useAppSelector((state) => state.ui);
    const { user } = useAppSelector((state) => state.auth);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [showNotifications, setShowNotifications] = useState(false);

    // Apply theme to document
    useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    // Load theme from localStorage on mount
    useEffect(() => {
        const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
        if (savedTheme && savedTheme !== theme) {
            dispatch(setTheme(savedTheme));
        }
    }, []);

    const toggleTheme = () => {
        dispatch(setTheme(theme === 'dark' ? 'light' : 'dark'));
    };

    const getPageTitle = () => {
        const path = location.pathname.split('/')[1] || 'dashboard';
        return path.charAt(0).toUpperCase() + path.slice(1).replace(/-/g, ' ');
    };

    const queryClient = useQueryClient();

    // Fetch dynamic notifications from backend
    const { data: notificationsData } = useQuery({
        queryKey: ['notifications', 'header-list'],
        queryFn: () => notificationsService.getNotifications({ limit: 5 }),
    });

    const notifications = notificationsData?.data || [];
    const unreadCount = notifications.filter(n => !n.isRead).length;

    // Mutation for marking all as read
    const markAllReadMutation = useMutation({
        mutationFn: () => notificationsService.markAsRead(undefined, true),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        },
    });

    // Time ago formatter helper
    const formatTimeAgo = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
        
        let interval = seconds / 31536000;
        if (interval > 1) return Math.floor(interval) + " years ago";
        interval = seconds / 2592000;
        if (interval > 1) return Math.floor(interval) + " months ago";
        interval = seconds / 86400;
        if (interval > 1) return Math.floor(interval) + " days ago";
        interval = seconds / 3600;
        if (interval > 1) return Math.floor(interval) + " hours ago";
        interval = seconds / 60;
        if (interval > 1) return Math.floor(interval) + " minutes ago";
        return Math.floor(seconds) + " seconds ago";
    };

    return (
        <header className="h-[72px] bg-[hsl(var(--color-card))] border-b border-[hsl(var(--color-border))] flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30 backdrop-blur-md bg-opacity-90">
            {/* Left side */}
            <div className="flex items-center gap-2 sm:gap-4">
                {/* Menu Button - Always visible */}
                <button
                    onClick={() => dispatch(toggleSidebar())}
                    className="p-2.5 hover:bg-[hsl(var(--color-muted))] text-[hsl(var(--color-muted-foreground))] hover:text-[hsl(var(--color-foreground))] rounded-xl transition-all"
                    aria-label="Toggle menu"
                >
                    <Menu className="w-5 h-5" />
                </button>

                {/* Page Title */}
                <div className="shrink-0 flex flex-col justify-center">
                    <h1 className="text-xl font-bold text-[hsl(var(--color-foreground))] tracking-tight">
                        {getPageTitle()}
                    </h1>
                    <p className="text-[11px] font-medium text-[hsl(var(--color-muted-foreground))] hidden sm:block uppercase tracking-wider mt-0.5">
                        {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
                    </p>
                </div>

                {/* Divider */}
                <div className="h-8 w-px bg-[hsl(var(--color-border))] hidden lg:block mx-2"></div>

                {/* Search - Desktop */}
                <div className="hidden lg:flex items-center gap-2 bg-[hsl(var(--color-muted)/0.6)] hover:bg-[hsl(var(--color-muted))] border border-transparent hover:border-[hsl(var(--color-border))] rounded-full px-4 py-2 w-64 xl:w-96 transition-all group focus-within:!bg-[hsl(var(--color-background))] focus-within:!border-[hsl(var(--color-primary)/0.3)] focus-within:ring-4 focus-within:ring-[hsl(var(--color-primary)/0.1)]">
                    <Search className="w-4 h-4 text-[hsl(var(--color-muted-foreground))] group-focus-within:text-[hsl(var(--color-primary))]" />
                    <input
                        type="text"
                        placeholder="Search cadets, camps, documents..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-transparent border-none outline-none text-sm flex-1 placeholder:text-[hsl(var(--color-muted-foreground))]"
                    />
                    <kbd className="hidden xl:inline-flex items-center justify-center h-5 px-2 text-[10px] font-semibold text-[hsl(var(--color-muted-foreground))] bg-[hsl(var(--color-background))] shadow-sm rounded-full border border-[hsl(var(--color-border))] group-focus-within:opacity-0 transition-opacity">
                        ⌘K
                    </kbd>
                </div>
            </div>

            {/* Right side */}
            <div className="flex items-center gap-1.5 sm:gap-3">
                {/* Mobile Search Toggle */}
                <button
                    onClick={() => setSearchOpen(!searchOpen)}
                    className="lg:hidden p-2.5 hover:bg-[hsl(var(--color-muted))] text-[hsl(var(--color-muted-foreground))] hover:text-[hsl(var(--color-foreground))] rounded-xl transition-all"
                >
                    {searchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
                </button>

                {/* AI Bot Quick Access */}
                <Link
                    to="/ai-bot"
                    className="hidden sm:flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[hsl(var(--color-primary)/0.1)] to-[hsl(var(--color-secondary)/0.1)] hover:from-[hsl(var(--color-primary)/0.15)] hover:to-[hsl(var(--color-secondary)/0.15)] rounded-full border border-[hsl(var(--color-primary)/0.2)] transition-all group"
                >
                    <Sparkles className="w-4 h-4 text-[hsl(var(--color-primary))] group-hover:animate-pulse" />
                    <span className="text-sm font-semibold text-[hsl(var(--color-primary))]">Ask AI</span>
                </Link>

                {/* Theme Toggle */}
                <button
                    onClick={toggleTheme}
                    className="p-2.5 hover:bg-[hsl(var(--color-muted))] rounded-xl transition-all duration-300"
                    aria-label="Toggle theme"
                >
                    {theme === 'dark' ? (
                        <Sun className="w-5 h-5 text-amber-400" />
                    ) : (
                        <Moon className="w-5 h-5 text-slate-600" />
                    )}
                </button>

                {/* Notifications */}
                <div className="relative">
                    <button
                        onClick={() => setShowNotifications(!showNotifications)}
                        className="p-2.5 hover:bg-[hsl(var(--color-muted))] rounded-xl transition-colors relative"
                        aria-label="Notifications"
                    >
                        <Bell className="w-5 h-5" />
                        {unreadCount > 0 && (
                            <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-[hsl(var(--color-error))] rounded-full flex items-center justify-center text-[10px] font-bold text-white animate-pulse">
                                {unreadCount}
                            </span>
                        )}
                    </button>

                    {/* Notifications Dropdown */}
                    {showNotifications && (
                        <>
                            <div
                                className="fixed inset-0 z-40"
                                onClick={() => setShowNotifications(false)}
                            />
                            <div className="absolute right-0 top-12 w-80 bg-[hsl(var(--color-card))] border border-[hsl(var(--color-border))] rounded-2xl shadow-xl z-50 animate-slide-down overflow-hidden">
                                <div className="p-4 border-b border-[hsl(var(--color-border))] flex items-center justify-between">
                                    <h3 className="font-semibold">Notifications</h3>
                                        <span 
                                        className="text-xs text-[hsl(var(--color-primary))] cursor-pointer hover:underline"
                                        onClick={() => markAllReadMutation.mutate()}
                                    >
                                        Mark all read
                                    </span>
                                </div>
                                <div className="max-h-80 overflow-y-auto">
                                    {notifications.length === 0 ? (
                                        <div className="p-6 text-center text-[hsl(var(--color-muted-foreground))]">
                                            <Bell className="w-8 h-8 opacity-20 mx-auto mb-2" />
                                            <p className="text-sm">No new notifications</p>
                                        </div>
                                    ) : (
                                        notifications.map((notif) => (
                                            <div
                                                key={notif.id}
                                                className={`p-4 hover:bg-[hsl(var(--color-muted)/0.5)] cursor-pointer border-b border-[hsl(var(--color-border))] last:border-b-0 ${!notif.isRead ? 'bg-[hsl(var(--color-primary)/0.05)]' : ''
                                                    }`}
                                            >
                                                <div className="flex items-start gap-3">
                                                    {!notif.isRead && (
                                                        <span className="w-2 h-2 mt-2 rounded-full bg-[hsl(var(--color-primary))] shrink-0" />
                                                    )}
                                                    <div className={!notif.isRead ? '' : 'ml-5'}>
                                                        <p className="text-sm font-medium">{notif.title}</p>
                                                        <p className="text-xs text-[hsl(var(--color-muted-foreground))] mt-0.5">
                                                            {notif.message}
                                                        </p>
                                                        <p className="text-[10px] text-[hsl(var(--color-muted-foreground))] mt-1">
                                                            {formatTimeAgo(notif.createdAt)}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                                <div className="p-3 border-t border-[hsl(var(--color-border))] bg-[hsl(var(--color-muted)/0.3)]">
                                    <Link
                                        to="/announcements"
                                        className="block text-center text-sm font-medium text-[hsl(var(--color-primary))] hover:underline"
                                        onClick={() => setShowNotifications(false)}
                                    >
                                        View all announcements →
                                    </Link>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* User Avatar */}
                {user && (
                    <Link
                        to="/profile"
                        className="flex items-center gap-3 p-1.5 pr-4 rounded-full border border-transparent hover:border-[hsl(var(--color-border))] hover:bg-[hsl(var(--color-card))] hover:shadow-sm transition-all ml-1"
                    >
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[hsl(var(--color-primary))] to-[hsl(var(--color-primary-dark))] flex items-center justify-center text-white text-sm font-bold shadow-md ring-2 ring-[hsl(var(--color-background))]">
                            {user.firstName[0]}{user.lastName[0]}
                        </div>
                        <div className="hidden lg:block text-left">
                            <p className="text-sm font-semibold text-[hsl(var(--color-foreground))] leading-tight">
                                {user.firstName}
                            </p>
                            <p className="text-[10px] text-[hsl(var(--color-muted-foreground))] uppercase font-medium mt-0.5">
                                {user.role.replace('_', ' ')}
                            </p>
                        </div>
                    </Link>
                )}
            </div>

            {/* Mobile Search Bar */}
            {searchOpen && (
                <div className="absolute top-16 left-0 right-0 p-4 bg-[hsl(var(--color-card))] border-b border-[hsl(var(--color-border))] lg:hidden animate-slide-down">
                    <div className="flex items-center gap-2 bg-[hsl(var(--color-muted))] rounded-xl px-4 py-3">
                        <Search className="w-5 h-5 text-[hsl(var(--color-muted-foreground))]" />
                        <input
                            type="text"
                            placeholder="Search..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="bg-transparent border-none outline-none text-sm flex-1"
                            autoFocus
                        />
                    </div>
                </div>
            )}
        </header>
    );
}
