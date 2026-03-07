import {
    Users,
    ClipboardCheck,
    Tent,
    Bell,
    TrendingUp,
    Calendar,
    Award,
    AlertCircle,
    FileText,
    Loader2,
    ChevronRight,
    Sparkles,
    Shield,
    Clock,
    ArrowUpRight,
    Zap,
    Target,
    BookOpen,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { UserRole, RoleDisplayNames, CalendarEvent, getEventTypeInfo, Notification } from '../../types';
import { useEffect, useState } from 'react';
import { fetchMyStats } from '../../store/slices/attendanceSlice';
import { analyticsService, calendarService, notificationsService } from '../../services';
import './DashboardPage.css';

interface DashboardStatsData {
    totalCadets: number;
    avgAttendanceRate: number;
    activeCamps: number;
    totalAnnouncements: number;
    newUsersThisMonth: number;
    pendingDocuments: number;
}

export default function DashboardPage() {
    const dispatch = useAppDispatch();
    const { user } = useAppSelector((state) => state.auth);
    const { myStats, isLoading: attendanceLoading } = useAppSelector((state) => state.attendance);

    const [dashStats, setDashStats] = useState<DashboardStatsData | null>(null);
    const [statsLoading, setStatsLoading] = useState(false);
    const [recentActivities, setRecentActivities] = useState<Notification[]>([]);
    const [activitiesLoading, setActivitiesLoading] = useState(true);
    const [upcomingEvents, setUpcomingEvents] = useState<CalendarEvent[]>([]);
    const [eventsLoading, setEventsLoading] = useState(true);

    const isAdminOrAno = user?.role === UserRole.SUPER_ADMIN || user?.role === UserRole.ANO || user?.role === UserRole.SENIOR_CADET;

    useEffect(() => {
        dispatch(fetchMyStats(new Date().getFullYear()));
        loadUpcomingEvents();
        loadRecentActivities();

        if (isAdminOrAno) {
            loadDashboardStats();
        }
    }, [dispatch]);

    const loadDashboardStats = async () => {
        setStatsLoading(true);
        try {
            const data = await analyticsService.getDashboardStats({ timeframe: 'month' });
            setDashStats({
                totalCadets: data.totalCadets,
                avgAttendanceRate: data.avgAttendanceRate,
                activeCamps: data.activeCamps,
                totalAnnouncements: data.totalAnnouncements,
                newUsersThisMonth: data.newUsersThisMonth,
                pendingDocuments: data.pendingDocuments,
            });
        } catch (error) {
            console.error('Failed to load dashboard stats:', error);
        } finally {
            setStatsLoading(false);
        }
    };

    const loadUpcomingEvents = async () => {
        setEventsLoading(true);
        try {
            const data = await calendarService.getUpcomingEvents(5);
            setUpcomingEvents(data);
        } catch (error) {
            console.error('Failed to load upcoming events:', error);
        } finally {
            setEventsLoading(false);
        }
    };

    const loadRecentActivities = async () => {
        setActivitiesLoading(true);
        try {
            const response = await notificationsService.getNotifications({ limit: 5 });
            setRecentActivities(response.data);
        } catch (error) {
            console.error('Failed to load recent activities:', error);
        } finally {
            setActivitiesLoading(false);
        }
    };

    const formatRelativeTime = (dateString: string): string => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    };

    const formatEventDate = (dateString: string): string => {
        const date = new Date(dateString);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);

        if (date.toDateString() === today.toDateString()) {
            return `Today, ${date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
        }
        if (date.toDateString() === tomorrow.toDateString()) {
            return `Tomorrow, ${date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
        }
        return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    const getNotificationIcon = (type: string) => {
        switch (type) {
            case 'ATTENDANCE': return <ClipboardCheck className="w-4 h-4" />;
            case 'ANNOUNCEMENT': return <Bell className="w-4 h-4" />;
            case 'CAMP': return <Tent className="w-4 h-4" />;
            case 'DOCUMENT': return <FileText className="w-4 h-4" />;
            case 'ACHIEVEMENT': return <Award className="w-4 h-4" />;
            default: return <Bell className="w-4 h-4" />;
        }
    };

    const getNotificationColor = (type: string) => {
        switch (type) {
            case 'ATTENDANCE': return 'noti-green';
            case 'ANNOUNCEMENT': return 'noti-blue';
            case 'CAMP': return 'noti-orange';
            case 'DOCUMENT': return 'noti-purple';
            case 'ACHIEVEMENT': return 'noti-gold';
            default: return 'noti-gray';
        }
    };

    const percentage = myStats?.attendancePercentage || 0;
    const radius = 52;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    const today = new Date();
    const greeting = today.getHours() < 12 ? 'Good Morning' : today.getHours() < 17 ? 'Good Afternoon' : 'Good Evening';

    const quickActions = [
        { label: 'Mark Attendance', icon: <ClipboardCheck className="w-5 h-5" />, path: '/attendance/mark', gradient: 'qa-gradient-green', description: 'Record today\'s parade' },
        { label: 'View Calendar', icon: <Calendar className="w-5 h-5" />, path: '/calendar', gradient: 'qa-gradient-blue', description: 'Upcoming events' },
        { label: 'My Profile', icon: <Shield className="w-5 h-5" />, path: '/profile', gradient: 'qa-gradient-purple', description: 'View your details' },
        { label: 'Announcements', icon: <Bell className="w-5 h-5" />, path: '/announcements', gradient: 'qa-gradient-orange', description: 'Latest updates' },
        { label: 'Handbook', icon: <BookOpen className="w-5 h-5" />, path: '/handbook', gradient: 'qa-gradient-teal', description: 'NCC reference' },
        { label: 'Shaurya AI', icon: <Zap className="w-5 h-5" />, path: '/ai-bot', gradient: 'qa-gradient-pink', description: 'Ask anything' },
    ];

    return (
        <div className="dashboard-page">
            {/* ===== Premium Welcome Banner ===== */}
            <div className="welcome-banner">
                <div className="welcome-bg-pattern" />
                <div className="welcome-content">
                    <div className="welcome-left">
                        <div className="welcome-greeting">
                            <Sparkles className="w-4 h-4" />
                            <span>{greeting}</span>
                        </div>
                        <h1 className="welcome-name">
                            {user?.firstName} {user?.lastName}
                        </h1>
                        <div className="welcome-meta">
                            <span className="welcome-role-badge">
                                <Shield className="w-3.5 h-3.5" />
                                {user && RoleDisplayNames[user.role]}
                            </span>
                            <span className="welcome-divider">•</span>
                            <span className="welcome-reg">Reg: {user?.regimentalNumber}</span>
                        </div>
                    </div>
                    <div className="welcome-right">
                        <div className="welcome-date-card">
                            <Clock className="w-4 h-4" />
                            <div>
                                <p className="welcome-date-label">Today</p>
                                <p className="welcome-date-value">
                                    {today.toLocaleDateString('en-IN', {
                                        weekday: 'short',
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric',
                                    })}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ===== Stats Cards (Admin/ANO) ===== */}
            {isAdminOrAno && (
                <div className="stats-grid">
                    {statsLoading ? (
                        [1, 2, 3, 4].map((i) => (
                            <div key={i} className="stat-card stat-card-skeleton">
                                <div className="stat-skeleton-icon" />
                                <div className="stat-skeleton-text">
                                    <div className="skel-line skel-sm" />
                                    <div className="skel-line skel-lg" />
                                    <div className="skel-line skel-md" />
                                </div>
                            </div>
                        ))
                    ) : dashStats ? (
                        <>
                            <div className="stat-card stat-card-blue">
                                <div className="stat-icon-wrap stat-icon-blue">
                                    <Users className="w-6 h-6" />
                                </div>
                                <div className="stat-info">
                                    <p className="stat-label">Total Cadets</p>
                                    <p className="stat-number">{dashStats.totalCadets}</p>
                                    <p className="stat-change stat-positive">
                                        <ArrowUpRight className="w-3 h-3" />
                                        +{dashStats.newUsersThisMonth} this month
                                    </p>
                                </div>
                                <div className="stat-bg-icon">
                                    <Users className="w-20 h-20" />
                                </div>
                            </div>

                            <div className="stat-card stat-card-green">
                                <div className="stat-icon-wrap stat-icon-green">
                                    <ClipboardCheck className="w-6 h-6" />
                                </div>
                                <div className="stat-info">
                                    <p className="stat-label">Avg Attendance</p>
                                    <p className="stat-number">{dashStats.avgAttendanceRate}%</p>
                                    <p className="stat-sub">This month's rate</p>
                                </div>
                                <div className="stat-bg-icon">
                                    <ClipboardCheck className="w-20 h-20" />
                                </div>
                            </div>

                            <div className="stat-card stat-card-amber">
                                <div className="stat-icon-wrap stat-icon-amber">
                                    <Tent className="w-6 h-6" />
                                </div>
                                <div className="stat-info">
                                    <p className="stat-label">Active Camps</p>
                                    <p className="stat-number">{dashStats.activeCamps}</p>
                                    <p className="stat-sub">{dashStats.pendingDocuments} pending docs</p>
                                </div>
                                <div className="stat-bg-icon">
                                    <Tent className="w-20 h-20" />
                                </div>
                            </div>

                            <div className="stat-card stat-card-indigo">
                                <div className="stat-icon-wrap stat-icon-indigo">
                                    <Bell className="w-6 h-6" />
                                </div>
                                <div className="stat-info">
                                    <p className="stat-label">Announcements</p>
                                    <p className="stat-number">{dashStats.totalAnnouncements}</p>
                                    <p className="stat-sub">Total published</p>
                                </div>
                                <div className="stat-bg-icon">
                                    <Bell className="w-20 h-20" />
                                </div>
                            </div>
                        </>
                    ) : null}
                </div>
            )}

            {/* ===== Quick Actions ===== */}
            <div className="section-card">
                <div className="section-header">
                    <div className="section-title-group">
                        <Zap className="w-5 h-5 section-icon" />
                        <h2 className="section-title">Quick Actions</h2>
                    </div>
                </div>
                <div className="quick-actions-grid">
                    {quickActions.map((action, index) => (
                        <Link key={index} to={action.path} className={`qa-card ${action.gradient}`}>
                            <div className="qa-icon-wrap">
                                {action.icon}
                            </div>
                            <div className="qa-text">
                                <span className="qa-label">{action.label}</span>
                                <span className="qa-desc">{action.description}</span>
                            </div>
                            <ChevronRight className="w-4 h-4 qa-arrow" />
                        </Link>
                    ))}
                </div>
            </div>

            {/* ===== Main Content Grid ===== */}
            <div className="dashboard-grid">
                {/* Left Column */}
                <div className="dashboard-col-main">
                    {/* Upcoming Events */}
                    <div className="section-card">
                        <div className="section-header">
                            <div className="section-title-group">
                                <Calendar className="w-5 h-5 section-icon" />
                                <h2 className="section-title">Upcoming Events</h2>
                            </div>
                            <Link to="/calendar" className="section-link">
                                View All <ChevronRight className="w-4 h-4" />
                            </Link>
                        </div>
                        {eventsLoading ? (
                            <div className="section-loading">
                                <Loader2 className="w-5 h-5 animate-spin" />
                                <span>Loading events...</span>
                            </div>
                        ) : upcomingEvents.length === 0 ? (
                            <div className="section-empty">
                                <div className="empty-icon-wrap">
                                    <Calendar className="w-8 h-8" />
                                </div>
                                <p className="empty-title">No upcoming events</p>
                                <p className="empty-desc">Events will appear here when scheduled</p>
                            </div>
                        ) : (
                            <div className="events-list">
                                {upcomingEvents.map((event) => {
                                    const typeInfo = getEventTypeInfo(event.eventType);
                                    return (
                                        <Link key={event.id} to="/calendar" className="event-item">
                                            <div className="event-date-badge" style={{ backgroundColor: typeInfo.color }}>
                                                <span className="event-date-day">
                                                    {new Date(event.startDate).getDate()}
                                                </span>
                                                <span className="event-date-month">
                                                    {new Date(event.startDate).toLocaleString('en-IN', { month: 'short' })}
                                                </span>
                                            </div>
                                            <div className="event-details">
                                                <p className="event-title">{event.title}</p>
                                                <div className="event-meta-row">
                                                    <span className="event-type-tag" style={{ backgroundColor: `${typeInfo.color}18`, color: typeInfo.color }}>
                                                        {typeInfo.label}
                                                    </span>
                                                    <span className="event-time">
                                                        <Clock className="w-3 h-3" />
                                                        {formatEventDate(event.startDate)}
                                                    </span>
                                                </div>
                                            </div>
                                            <ChevronRight className="w-4 h-4 event-arrow" />
                                        </Link>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Recent Activity */}
                    <div className="section-card">
                        <div className="section-header">
                            <div className="section-title-group">
                                <Bell className="w-5 h-5 section-icon" />
                                <h2 className="section-title">Recent Activity</h2>
                            </div>
                            <Link to="/announcements" className="section-link">
                                View All <ChevronRight className="w-4 h-4" />
                            </Link>
                        </div>
                        {activitiesLoading ? (
                            <div className="section-loading">
                                <Loader2 className="w-5 h-5 animate-spin" />
                                <span>Loading activity...</span>
                            </div>
                        ) : recentActivities.length === 0 ? (
                            <div className="section-empty">
                                <div className="empty-icon-wrap">
                                    <Bell className="w-8 h-8" />
                                </div>
                                <p className="empty-title">No recent activity</p>
                                <p className="empty-desc">Your latest notifications will appear here</p>
                            </div>
                        ) : (
                            <div className="activity-list">
                                {recentActivities.map((activity) => (
                                    <div key={activity.id} className="activity-item">
                                        <div className={`activity-icon ${getNotificationColor(activity.type)}`}>
                                            {getNotificationIcon(activity.type)}
                                        </div>
                                        <div className="activity-content">
                                            <p className="activity-title">{activity.title || activity.message}</p>
                                            {activity.message && activity.title && (
                                                <p className="activity-desc">{activity.message}</p>
                                            )}
                                        </div>
                                        <span className="activity-time">{formatRelativeTime(activity.createdAt)}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column — Attendance */}
                <div className="dashboard-col-side">
                    <div className="section-card attendance-card">
                        <div className="section-header">
                            <div className="section-title-group">
                                <Target className="w-5 h-5 section-icon" />
                                <h2 className="section-title">Your Attendance</h2>
                            </div>
                        </div>
                        {attendanceLoading ? (
                            <div className="section-loading">
                                <Loader2 className="w-5 h-5 animate-spin" />
                                <span>Loading...</span>
                            </div>
                        ) : (
                            <div className="attendance-overview">
                                <div className="attendance-ring-wrap">
                                    <svg className="attendance-ring" viewBox="0 0 128 128">
                                        <circle
                                            cx="64" cy="64" r={radius}
                                            fill="none"
                                            stroke="hsl(var(--color-muted))"
                                            strokeWidth="10"
                                        />
                                        <circle
                                            cx="64" cy="64" r={radius}
                                            fill="none"
                                            stroke={percentage >= 75 ? "hsl(142, 76%, 36%)" : "hsl(38, 92%, 50%)"}
                                            strokeWidth="10"
                                            strokeDasharray={circumference}
                                            strokeDashoffset={strokeDashoffset}
                                            strokeLinecap="round"
                                            className="attendance-progress"
                                        />
                                    </svg>
                                    <div className="attendance-ring-center">
                                        <span className="ring-percentage">{percentage}%</span>
                                        <span className="ring-label">Attendance</span>
                                    </div>
                                </div>

                                <div className="attendance-stats-row">
                                    <div className="att-stat">
                                        <div className="att-stat-dot att-dot-total" />
                                        <div>
                                            <p className="att-stat-value">{myStats?.totalDays || 0}</p>
                                            <p className="att-stat-label">Total Parades</p>
                                        </div>
                                    </div>
                                    <div className="att-stat">
                                        <div className="att-stat-dot att-dot-present" />
                                        <div>
                                            <p className="att-stat-value">{myStats?.presentDays || 0}</p>
                                            <p className="att-stat-label">Present</p>
                                        </div>
                                    </div>
                                    <div className="att-stat">
                                        <div className="att-stat-dot att-dot-absent" />
                                        <div>
                                            <p className="att-stat-value">{myStats?.absentDays || 0}</p>
                                            <p className="att-stat-label">Absent</p>
                                        </div>
                                    </div>
                                </div>

                                {percentage >= 75 ? (
                                    <div className="att-status att-eligible">
                                        <TrendingUp className="w-4 h-4" />
                                        <span>Eligible for C-Certificate</span>
                                    </div>
                                ) : (
                                    <div className="att-status att-warning">
                                        <AlertCircle className="w-4 h-4" />
                                        <span>Below 75% — Attend more parades</span>
                                    </div>
                                )}

                                <Link to="/attendance" className="att-view-link">
                                    View Full Report <ChevronRight className="w-4 h-4" />
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Attendance Alert for Cadets */}
                    {(user?.role === UserRole.SENIOR_CADET || user?.role === UserRole.JUNIOR_CADET) && percentage < 75 && percentage > 0 && (
                        <div className="alert-card">
                            <div className="alert-icon-wrap">
                                <AlertCircle className="w-5 h-5" />
                            </div>
                            <div className="alert-content">
                                <h4 className="alert-title">Attendance Alert</h4>
                                <p className="alert-desc">
                                    Your attendance is below 75%. Attend upcoming parades to stay eligible for camps and exams.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
