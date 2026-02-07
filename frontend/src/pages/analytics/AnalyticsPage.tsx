import { useState, useEffect } from 'react';
import { analyticsService } from '../../services';
import {
    DashboardStats,
    UserActivityStats,
    SystemHealthStats,
    ApiUsageStats,
    AnalyticsTimeframe,
} from '../../types';
import './AnalyticsPage.css';

export function AnalyticsPage() {
    const [timeframe, setTimeframe] = useState<AnalyticsTimeframe>('month');
    const [loading, setLoading] = useState(true);
    const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
    const [userStats, setUserStats] = useState<UserActivityStats | null>(null);
    const [systemHealth, setSystemHealth] = useState<SystemHealthStats | null>(null);
    const [apiUsage, setApiUsage] = useState<ApiUsageStats | null>(null);

    useEffect(() => {
        loadAllData();
    }, [timeframe]);

    const loadAllData = async () => {
        setLoading(true);
        try {
            const [dashboard, users, health, api] = await Promise.all([
                analyticsService.getDashboardStats({ timeframe }),
                analyticsService.getUserActivityStats({ timeframe }),
                analyticsService.getSystemHealth(),
                analyticsService.getApiUsageStats({ timeframe }),
            ]);
            setDashboardStats(dashboard);
            setUserStats(users);
            setSystemHealth(health);
            setApiUsage(api);
        } catch (error) {
            console.error('Failed to load analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatNumber = (num: number): string => {
        if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
        if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
        return num.toString();
    };

    const getHealthStatus = (value: number, threshold: { warning: number; error: number }): 'healthy' | 'warning' | 'error' => {
        if (value >= threshold.error) return 'error';
        if (value >= threshold.warning) return 'warning';
        return 'healthy';
    };

    const getDbStatusIcon = (status: 'healthy' | 'degraded' | 'down'): string => {
        switch (status) {
            case 'healthy': return '✓';
            case 'degraded': return '⚠';
            case 'down': return '✕';
        }
    };

    if (loading) {
        return (
            <div className="analytics-page">
                <div className="analytics-loading">
                    <div className="loading-spinner"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="analytics-page">
            {/* Header */}
            <div className="analytics-header">
                <h1>📊 Analytics Dashboard</h1>
                <div className="timeframe-selector">
                    {(['today', 'week', 'month', 'year', 'all'] as AnalyticsTimeframe[]).map(tf => (
                        <button
                            key={tf}
                            className={`timeframe-btn ${timeframe === tf ? 'active' : ''}`}
                            onClick={() => setTimeframe(tf)}
                        >
                            {tf.charAt(0).toUpperCase() + tf.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Stats Grid */}
            {dashboardStats && (
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-card-header">
                            <div className="stat-icon users">👥</div>
                            <div className="stat-trend up">+{dashboardStats.newUsersThisWeek} this week</div>
                        </div>
                        <div className="stat-value">{formatNumber(dashboardStats.totalUsers)}</div>
                        <div className="stat-label">Total Users ({dashboardStats.activeUsers} active)</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-card-header">
                            <div className="stat-icon cadets">🎖️</div>
                            <div className="stat-trend up">{Math.round((dashboardStats.verifiedCadets / Math.max(dashboardStats.totalCadets, 1)) * 100)}% verified</div>
                        </div>
                        <div className="stat-value">{formatNumber(dashboardStats.totalCadets)}</div>
                        <div className="stat-label">Total Cadets</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-card-header">
                            <div className="stat-icon attendance">📋</div>
                        </div>
                        <div className="stat-value">{dashboardStats.avgAttendanceRate}%</div>
                        <div className="stat-label">Avg Attendance Rate</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-card-header">
                            <div className="stat-icon documents">📄</div>
                            <div className="stat-trend down">{dashboardStats.pendingDocuments} pending</div>
                        </div>
                        <div className="stat-value">{formatNumber(dashboardStats.totalDocuments)}</div>
                        <div className="stat-label">Total Documents</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-card-header">
                            <div className="stat-icon camps">🏕️</div>
                        </div>
                        <div className="stat-value">{dashboardStats.totalCamps}</div>
                        <div className="stat-label">Total Camps ({dashboardStats.activeCamps} active)</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-card-header">
                            <div className="stat-icon ai">🤖</div>
                        </div>
                        <div className="stat-value">{formatNumber(dashboardStats.aiBotQueries)}</div>
                        <div className="stat-label">AI Bot Queries ({dashboardStats.avgResponseTime}ms avg)</div>
                    </div>
                </div>
            )}

            {/* System Health */}
            {systemHealth && (
                <div className="analytics-section">
                    <div className="section-header">
                        <h2>🖥️ System Health</h2>
                    </div>
                    <div className="health-grid">
                        <div className="health-item">
                            <div className={`health-status ${systemHealth.dbConnectionStatus}`}>
                                {getDbStatusIcon(systemHealth.dbConnectionStatus)}
                            </div>
                            <div className="health-label">Database</div>
                            <div className="health-value">{systemHealth.dbConnectionStatus}</div>
                        </div>
                        <div className="health-item">
                            <div className={`health-status ${getHealthStatus(systemHealth.memoryUsage.percentage, { warning: 70, error: 90 })}`}>
                                💾
                            </div>
                            <div className="health-label">Memory Usage</div>
                            <div className="health-value">{systemHealth.memoryUsage.percentage}%</div>
                        </div>
                        <div className="health-item">
                            <div className="health-status healthy">⏱️</div>
                            <div className="health-label">Uptime</div>
                            <div className="health-value">{systemHealth.uptime}h</div>
                        </div>
                        <div className="health-item">
                            <div className={`health-status ${getHealthStatus(systemHealth.errorRate, { warning: 5, error: 10 })}`}>
                                ⚠️
                            </div>
                            <div className="health-label">Error Rate</div>
                            <div className="health-value">{systemHealth.errorRate}%</div>
                        </div>
                        <div className="health-item">
                            <div className={`health-status ${getHealthStatus(systemHealth.avgResponseTime, { warning: 500, error: 1000 })}`}>
                                ⚡
                            </div>
                            <div className="health-label">Avg Response</div>
                            <div className="health-value">{systemHealth.avgResponseTime}ms</div>
                        </div>
                    </div>
                </div>
            )}

            {/* Users by Role */}
            {userStats && (
                <div className="analytics-section">
                    <div className="section-header">
                        <h2>👥 Users by Role</h2>
                    </div>
                    <div className="role-distribution">
                        {userStats.usersByRole.map(r => (
                            <div key={r.role} className="role-item">
                                <div className="role-count">{r.count}</div>
                                <div className="role-name">{r.role.replace('_', ' ').toLowerCase()}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* API Usage */}
            {apiUsage && (
                <div className="analytics-section">
                    <div className="section-header">
                        <h2>📡 API Usage</h2>
                    </div>

                    <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
                        <div className="stat-card" style={{ background: 'hsl(var(--color-surface))' }}>
                            <div className="stat-value">{formatNumber(apiUsage.totalRequests)}</div>
                            <div className="stat-label">Total Requests</div>
                        </div>
                        <div className="stat-card" style={{ background: 'hsl(var(--color-surface))' }}>
                            <div className="stat-value" style={{ color: 'hsl(var(--color-success))' }}>{formatNumber(apiUsage.successfulRequests)}</div>
                            <div className="stat-label">Successful</div>
                        </div>
                        <div className="stat-card" style={{ background: 'hsl(var(--color-surface))' }}>
                            <div className="stat-value" style={{ color: 'hsl(var(--color-error))' }}>{formatNumber(apiUsage.failedRequests)}</div>
                            <div className="stat-label">Failed</div>
                        </div>
                        <div className="stat-card" style={{ background: 'hsl(var(--color-surface))' }}>
                            <div className="stat-value">{apiUsage.avgResponseTime}ms</div>
                            <div className="stat-label">Avg Response Time</div>
                        </div>
                    </div>

                    {/* Hourly Distribution */}
                    <h3 style={{ fontSize: '0.9rem', marginBottom: '1rem', color: 'hsl(var(--color-muted-foreground))' }}>
                        Requests by Hour
                    </h3>
                    <div className="hourly-chart">
                        {apiUsage.requestsByHour.map(h => {
                            const maxCount = Math.max(...apiUsage.requestsByHour.map(x => x.count), 1);
                            const height = (h.count / maxCount) * 100;
                            return (
                                <div
                                    key={h.hour}
                                    className="hour-bar"
                                    style={{ height: `${Math.max(height, 4)}%` }}
                                    data-count={h.count}
                                    title={`${h.hour}:00 - ${h.count} requests`}
                                />
                            );
                        })}
                    </div>

                    {/* Top Endpoints */}
                    {apiUsage.requestsByEndpoint.length > 0 && (
                        <>
                            <h3 style={{ fontSize: '0.9rem', margin: '1.5rem 0 1rem', color: 'hsl(var(--color-muted-foreground))' }}>
                                Top Endpoints
                            </h3>
                            <div style={{ overflowX: 'auto' }}>
                                <table className="api-table">
                                    <thead>
                                        <tr>
                                            <th>Endpoint</th>
                                            <th>Requests</th>
                                            <th>Avg Time</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {apiUsage.requestsByEndpoint.slice(0, 10).map((e, idx) => (
                                            <tr key={idx}>
                                                <td className="endpoint-cell">{e.endpoint}</td>
                                                <td><span className="count-badge">{e.count}</span></td>
                                                <td>{e.avgTime}ms</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}

                    {/* Errors by Type */}
                    {apiUsage.errorsByType.length > 0 && (
                        <>
                            <h3 style={{ fontSize: '0.9rem', margin: '1.5rem 0 1rem', color: 'hsl(var(--color-muted-foreground))' }}>
                                Errors by Type
                            </h3>
                            {apiUsage.errorsByType.map(e => (
                                <div key={e.type} className="progress-container">
                                    <div className="progress-header">
                                        <span className="progress-label">{e.type}</span>
                                        <span className="progress-value">{e.count}</span>
                                    </div>
                                    <div className="progress-bar">
                                        <div
                                            className="progress-fill error"
                                            style={{ width: `${(e.count / Math.max(apiUsage.failedRequests, 1)) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

export default AnalyticsPage;
