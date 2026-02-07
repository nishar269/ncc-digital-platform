import { Menu, Bell, Search, Moon, Sun, X, Sparkles } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { toggleSidebar, setTheme } from '../../store/slices/uiSlice';
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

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

    const notifications = [
        { id: 1, title: 'Camp Registration Open', message: 'CATC Camp 2026 registration is now open', time: '5 min ago', unread: true },
        { id: 2, title: 'Attendance Reminder', message: 'Mark your attendance for today\'s parade', time: '1 hour ago', unread: true },
        { id: 3, title: 'Document Approved', message: 'Your B-Certificate has been verified', time: '2 hours ago', unread: false },
    ];

    const unreadCount = notifications.filter(n => n.unread).length;

    return (
        <header className="h-16 bg-[hsl(var(--color-card))] border-b border-[hsl(var(--color-border))] flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30 backdrop-blur-sm bg-opacity-95">
            {/* Left side */}
            <div className="flex items-center gap-4">
                {/* Menu Button - Always visible */}
                <button
                    onClick={() => dispatch(toggleSidebar())}
                    className="p-2 hover:bg-[hsl(var(--color-muted))] rounded-xl transition-colors"
                    aria-label="Toggle menu"
                >
                    <Menu className="w-5 h-5" />
                </button>

                {/* Page Title */}
                <div>
                    <h1 className="text-lg font-semibold text-[hsl(var(--color-foreground))]">
                        {getPageTitle()}
                    </h1>
                    <p className="text-xs text-[hsl(var(--color-muted-foreground))] hidden sm:block">
                        {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
                    </p>
                </div>

                {/* Search - Desktop */}
                <div className="hidden lg:flex items-center gap-2 bg-[hsl(var(--color-muted))] rounded-xl px-4 py-2.5 w-72 ml-4 group focus-within:ring-2 focus-within:ring-[hsl(var(--color-primary)/0.5)] transition-all">
                    <Search className="w-4 h-4 text-[hsl(var(--color-muted-foreground))] group-focus-within:text-[hsl(var(--color-primary))]" />
                    <input
                        type="text"
                        placeholder="Search cadets, camps, documents..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-transparent border-none outline-none text-sm flex-1 placeholder:text-[hsl(var(--color-muted-foreground))]"
                    />
                    <kbd className="hidden xl:inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium text-[hsl(var(--color-muted-foreground))] bg-[hsl(var(--color-background))] rounded border border-[hsl(var(--color-border))]">
                        ⌘K
                    </kbd>
                </div>
            </div>

            {/* Right side */}
            <div className="flex items-center gap-2">
                {/* Mobile Search Toggle */}
                <button
                    onClick={() => setSearchOpen(!searchOpen)}
                    className="lg:hidden p-2 hover:bg-[hsl(var(--color-muted))] rounded-xl transition-colors"
                >
                    {searchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
                </button>

                {/* AI Bot Quick Access */}
                <Link
                    to="/ai-bot"
                    className="hidden sm:flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-[hsl(var(--color-primary)/0.1)] to-[hsl(var(--color-secondary)/0.1)] hover:from-[hsl(var(--color-primary)/0.2)] hover:to-[hsl(var(--color-secondary)/0.2)] rounded-xl transition-all group"
                >
                    <Sparkles className="w-4 h-4 text-[hsl(var(--color-primary))] group-hover:animate-pulse" />
                    <span className="text-sm font-medium text-[hsl(var(--color-foreground))]">Ask AI</span>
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
                                    <span className="text-xs text-[hsl(var(--color-primary))] cursor-pointer hover:underline">
                                        Mark all read
                                    </span>
                                </div>
                                <div className="max-h-80 overflow-y-auto">
                                    {notifications.map((notif) => (
                                        <div
                                            key={notif.id}
                                            className={`p-4 hover:bg-[hsl(var(--color-muted)/0.5)] cursor-pointer border-b border-[hsl(var(--color-border))] last:border-b-0 ${notif.unread ? 'bg-[hsl(var(--color-primary)/0.05)]' : ''
                                                }`}
                                        >
                                            <div className="flex items-start gap-3">
                                                {notif.unread && (
                                                    <span className="w-2 h-2 mt-2 rounded-full bg-[hsl(var(--color-primary))]" />
                                                )}
                                                <div className={notif.unread ? '' : 'ml-5'}>
                                                    <p className="text-sm font-medium">{notif.title}</p>
                                                    <p className="text-xs text-[hsl(var(--color-muted-foreground))] mt-0.5">
                                                        {notif.message}
                                                    </p>
                                                    <p className="text-[10px] text-[hsl(var(--color-muted-foreground))] mt-1">
                                                        {notif.time}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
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
                        className="flex items-center gap-3 p-1.5 pr-3 rounded-xl hover:bg-[hsl(var(--color-muted))] transition-colors"
                    >
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[hsl(var(--color-primary))] to-[hsl(var(--color-primary-dark))] flex items-center justify-center text-white text-sm font-semibold shadow-md">
                            {user.firstName[0]}{user.lastName[0]}
                        </div>
                        <div className="hidden lg:block">
                            <p className="text-sm font-medium text-[hsl(var(--color-foreground))]">
                                {user.firstName}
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
