import {
    Users,
    ClipboardCheck,
    Tent,
    Bell,
    TrendingUp,
    Calendar,
    Award,
    AlertCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { UserRole, RoleDisplayNames } from '../../types';
import { useEffect } from 'react';
import { fetchMyStats } from '../../store/slices/attendanceSlice';

interface StatCard {
    title: string;
    value: string | number;
    change?: string;
    changeType?: 'positive' | 'negative' | 'neutral';
    icon: React.ReactNode;
    color: string;
}

export default function DashboardPage() {
    const dispatch = useAppDispatch();
    const { user } = useAppSelector((state) => state.auth);
    const { myStats, isLoading } = useAppSelector((state) => state.attendance);

    useEffect(() => {
        dispatch(fetchMyStats(new Date().getFullYear()));
    }, [dispatch]);

    // Admin/Senior Stats (Mock for now, would come from analytics slice)
    const stats: StatCard[] = [
        {
            title: 'Total Cadets',
            value: 248,
            change: '+12 this month',
            changeType: 'positive',
            icon: <Users className="w-6 h-6" />,
            color: 'hsl(var(--color-primary))',
        },
        {
            title: 'Attendance Today',
            value: '92%',
            change: '+5% vs yesterday',
            changeType: 'positive',
            icon: <ClipboardCheck className="w-6 h-6" />,
            color: 'hsl(var(--color-success))',
        },
        {
            title: 'Upcoming Camps',
            value: 3,
            change: '2 applications pending',
            changeType: 'neutral',
            icon: <Tent className="w-6 h-6" />,
            color: 'hsl(var(--color-warning))',
        },
        {
            title: 'Announcements',
            value: 5,
            change: '2 unread',
            changeType: 'neutral',
            icon: <Bell className="w-6 h-6" />,
            color: 'hsl(var(--color-info))',
        },
    ];

    const recentActivities = [
        { id: 1, action: 'Attendance marked', time: '10 mins ago', type: 'attendance' },
        { id: 2, action: 'New announcement posted', time: '1 hour ago', type: 'announcement' },
        { id: 3, action: 'Camp application approved', time: '2 hours ago', type: 'camp' },
        { id: 4, action: 'Document uploaded', time: '3 hours ago', type: 'document' },
        { id: 5, action: 'Profile updated', time: 'Yesterday', type: 'profile' },
    ];

    const upcomingEvents = [
        { id: 1, title: 'Morning Parade', date: 'Today, 6:00 AM', type: 'drill' },
        { id: 2, title: 'Independence Day Prep', date: 'Tomorrow, 9:00 AM', type: 'event' },
        { id: 3, title: 'CATC Camp', date: 'Feb 15-25', type: 'camp' },
    ];

    // Calculate circumference for progress circle
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    const percentage = myStats?.attendancePercentage || 0;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Welcome Header */}
            <div className="bg-gradient-to-r from-[hsl(var(--color-primary))] to-[hsl(var(--color-primary-dark))] rounded-2xl p-6 text-white shadow-lg shadow-[hsl(var(--color-primary)/0.2)]">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <p className="text-white/80 text-sm">Welcome back,</p>
                        <h1 className="text-2xl font-bold">
                            {user?.firstName} {user?.lastName}
                        </h1>
                        <p className="text-white/90 text-sm mt-1">
                            {user && RoleDisplayNames[user.role]} • Regimental No: {user?.regimentalNumber}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2">
                            <p className="text-sm text-white/80">Today's Date</p>
                            <p className="font-semibold">
                                {new Date().toLocaleDateString('en-IN', {
                                    weekday: 'long',
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric',
                                })}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Grid - Admin Only */}
            {(user?.role === UserRole.SUPER_ADMIN ||
                user?.role === UserRole.ANO ||
                user?.role === UserRole.SENIOR_CADET) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {stats.map((stat, index) => (
                            <div
                                key={index}
                                className="card-ncc"
                            >
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="text-sm text-[hsl(var(--color-muted-foreground))]">
                                            {stat.title}
                                        </p>
                                        <p className="text-2xl font-bold mt-1">{stat.value}</p>
                                        {stat.change && (
                                            <p
                                                className={`text-xs mt-1 ${stat.changeType === 'positive'
                                                    ? 'text-green-600'
                                                    : stat.changeType === 'negative'
                                                        ? 'text-red-600'
                                                        : 'text-[hsl(var(--color-muted-foreground))]'
                                                    }`}
                                            >
                                                {stat.change}
                                            </p>
                                        )}
                                    </div>
                                    <div
                                        className="w-12 h-12 rounded-xl flex items-center justify-center"
                                        style={{ backgroundColor: `${stat.color}20`, color: stat.color }}
                                    >
                                        {stat.icon}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Quick Actions */}
                <div className="lg:col-span-2 card-ncc">
                    <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {[
                            { label: 'Mark Attendance', icon: <ClipboardCheck className="w-5 h-5" />, color: 'primary', path: '/attendance/mark' },
                            { label: 'View Calendar', icon: <Calendar className="w-5 h-5" />, color: 'secondary', path: '/calendar' },
                            { label: 'My Profile', icon: <Users className="w-5 h-5" />, color: 'info', path: '/profile' },
                            { label: 'Announcements', icon: <Bell className="w-5 h-5" />, color: 'warning', path: '/announcements' },
                        ].map((action, index) => (
                            <Link
                                key={index}
                                to={action.path}
                                className="flex flex-col items-center gap-2 p-4 rounded-xl bg-[hsl(var(--color-muted))] hover:bg-[hsl(var(--color-muted-foreground)/0.1)] transition-colors group"
                            >
                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center bg-[hsl(var(--color-${action.color})/0.1)] text-[hsl(var(--color-${action.color}))] group-hover:scale-110 transition-transform`}>
                                    {action.icon}
                                </div>
                                <span className="text-sm font-medium text-center">{action.label}</span>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Upcoming Events */}
                <div className="card-ncc">
                    <h2 className="text-lg font-semibold mb-4">Upcoming Events</h2>
                    <div className="space-y-3">
                        {upcomingEvents.map((event) => (
                            <div
                                key={event.id}
                                className="flex items-center gap-3 p-3 rounded-lg bg-[hsl(var(--color-muted))]"
                            >
                                <div className="w-10 h-10 rounded-lg bg-[hsl(var(--color-primary)/0.1)] flex items-center justify-center">
                                    <Calendar className="w-5 h-5 text-[hsl(var(--color-primary))]" />
                                </div>
                                <div>
                                    <p className="font-medium text-sm">{event.title}</p>
                                    <p className="text-xs text-[hsl(var(--color-muted-foreground))]">
                                        {event.date}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="lg:col-span-2 card-ncc">
                    <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
                    <div className="space-y-3">
                        {recentActivities.map((activity) => (
                            <div
                                key={activity.id}
                                className="flex items-center gap-3 p-3 rounded-lg hover:bg-[hsl(var(--color-muted))] transition-colors"
                            >
                                <div className="w-2 h-2 rounded-full bg-[hsl(var(--color-primary))]" />
                                <div className="flex-1">
                                    <p className="text-sm">{activity.action}</p>
                                </div>
                                <span className="text-xs text-[hsl(var(--color-muted-foreground))]">
                                    {activity.time}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Attendance Overview */}
                <div className="card-ncc">
                    <h2 className="text-lg font-semibold mb-4">Your Attendance</h2>
                    <div className="text-center py-4">
                        <div className="relative w-32 h-32 mx-auto">
                            {/* Background Circle */}
                            <svg className="w-full h-full transform -rotate-90">
                                <circle
                                    cx="64"
                                    cy="64"
                                    r={radius}
                                    stroke="hsl(var(--color-muted))"
                                    strokeWidth="12"
                                    fill="none"
                                />
                                {/* Progress Circle */}
                                <circle
                                    cx="64"
                                    cy="64"
                                    r={radius}
                                    stroke={percentage >= 75 ? "hsl(var(--color-success))" : "hsl(var(--color-warning))"}
                                    strokeWidth="12"
                                    fill="none"
                                    strokeDasharray={circumference}
                                    strokeDashoffset={strokeDashoffset}
                                    strokeLinecap="round"
                                    className="transition-all duration-1000 ease-out"
                                />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-3xl font-bold">{percentage}%</span>
                                <span className="text-[10px] text-[hsl(var(--color-muted-foreground))]">Average</span>
                            </div>
                        </div>
                        <p className="text-sm text-[hsl(var(--color-muted-foreground))] mt-4">
                            Total Parades: {myStats?.totalDays || 0}
                        </p>
                        <div className="flex justify-center gap-4 mt-2">
                            <div className="text-center">
                                <p className="text-xs text-[hsl(var(--color-muted-foreground))]">Present</p>
                                <p className="font-bold text-[hsl(var(--color-success))]">{myStats?.presentDays || 0}</p>
                            </div>
                            <div className="text-center">
                                <p className="text-xs text-[hsl(var(--color-muted-foreground))]">Absent</p>
                                <p className="font-bold text-[hsl(var(--color-error))]">{myStats?.absentDays || 0}</p>
                            </div>
                        </div>
                        {percentage >= 75 ? (
                            <div className="flex items-center justify-center gap-1 mt-4 text-green-600">
                                <TrendingUp className="w-4 h-4" />
                                <span className="text-xs font-medium">Eligible for C-Cert</span>
                            </div>
                        ) : (
                            <div className="flex items-center justify-center gap-1 mt-4 text-amber-600">
                                <AlertCircle className="w-4 h-4" />
                                <span className="text-xs font-medium">Low Attendance</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Alerts */}
            {(user?.role === UserRole.SENIOR_CADET || user?.role === UserRole.JUNIOR_CADET) && percentage < 75 && percentage > 0 && (
                <div className="card-ncc border-l-4 border-l-[hsl(var(--color-warning))]">
                    <div className="flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-[hsl(var(--color-warning))] flex-shrink-0 mt-0.5" />
                        <div>
                            <h3 className="font-semibold">Attendance Alert</h3>
                            <p className="text-sm text-[hsl(var(--color-muted-foreground))]">
                                Your attendance is below 75%. You need to attend upcoming parades to be eligible for camps and exams.
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
