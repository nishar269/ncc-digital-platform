import React, { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    fetchMyAttendance,
    fetchMyStats,
} from '../../store/slices/attendanceSlice';
import {
    AttendanceType,
    AttendanceStatus,
    AttendanceTypeDisplayNames,
    AttendanceStatusDisplayNames,
    AttendanceStatusColors,
} from '../../types';
import './AttendancePage.css';

const AttendancePage: React.FC = () => {
    const dispatch = useAppDispatch();
    const { myAttendance, myAttendanceMeta, myStats, isLoading, error } = useAppSelector(
        (state) => state.attendance
    );

    const [activeTab, setActiveTab] = useState<'history' | 'stats'>('stats');
    const [filterType, setFilterType] = useState<AttendanceType | ''>('');
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        dispatch(fetchMyStats(selectedYear));
    }, [dispatch, selectedYear]);

    useEffect(() => {
        if (activeTab === 'history') {
            dispatch(fetchMyAttendance({
                page: currentPage,
                limit: 20,
                type: filterType || undefined,
            }));
        }
    }, [dispatch, activeTab, currentPage, filterType]);

    const formatDate = (dateString: string): string => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            weekday: 'short',
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const getMonthName = (monthStr: string): string => {
        const [year, month] = monthStr.split('-');
        const date = new Date(parseInt(year), parseInt(month) - 1);
        return date.toLocaleDateString('en-IN', { month: 'short' });
    };

    const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

    return (
        <div className="attendance-page">
            {/* Header */}
            <div className="attendance-header">
                <div className="header-content">
                    <h1>My Attendance</h1>
                    <p>View your attendance history and statistics</p>
                </div>
            </div>

            {/* Stats Overview Cards */}
            {myStats && (
                <div className="stats-overview">
                    <div className="stat-card primary">
                        <div className="stat-icon">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                <polyline points="22 4 12 14.01 9 11.01" />
                            </svg>
                        </div>
                        <div className="stat-info">
                            <span className="stat-value">{myStats.attendancePercentage}%</span>
                            <span className="stat-label">Attendance Rate</span>
                        </div>
                        <div className="stat-trend">
                            {myStats.eligibility.campEligible ? (
                                <span className="trend-up">Camp Eligible</span>
                            ) : (
                                <span className="trend-down">Below Threshold</span>
                            )}
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon present">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="20 6 9 17 4 12" />
                            </svg>
                        </div>
                        <div className="stat-info">
                            <span className="stat-value">{myStats.presentDays}</span>
                            <span className="stat-label">Days Present</span>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon late">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10" />
                                <polyline points="12 6 12 12 16 14" />
                            </svg>
                        </div>
                        <div className="stat-info">
                            <span className="stat-value">{myStats.lateDays}</span>
                            <span className="stat-label">Days Late</span>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon absent">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10" />
                                <line x1="15" y1="9" x2="9" y2="15" />
                                <line x1="9" y1="9" x2="15" y2="15" />
                            </svg>
                        </div>
                        <div className="stat-info">
                            <span className="stat-value">{myStats.absentDays}</span>
                            <span className="stat-label">Days Absent</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Eligibility Section */}
            {myStats && (
                <div className="eligibility-section">
                    <h3>Certificate Eligibility</h3>
                    <div className="eligibility-cards">
                        <div className={`eligibility-card ${myStats.eligibility.campEligible ? 'eligible' : 'not-eligible'}`}>
                            <div className="eligibility-icon">
                                {myStats.eligibility.campEligible ? '✓' : '✗'}
                            </div>
                            <div className="eligibility-info">
                                <span className="eligibility-title">Camp Eligibility</span>
                                <span className="eligibility-threshold">
                                    Required: {myStats.thresholds.CAMP_ELIGIBILITY}%
                                </span>
                            </div>
                        </div>

                        <div className={`eligibility-card ${myStats.eligibility.cCertificate ? 'eligible' : 'not-eligible'}`}>
                            <div className="eligibility-icon">
                                {myStats.eligibility.cCertificate ? '✓' : '✗'}
                            </div>
                            <div className="eligibility-info">
                                <span className="eligibility-title">C Certificate</span>
                                <span className="eligibility-threshold">
                                    Required: {myStats.thresholds.C_CERTIFICATE}%
                                </span>
                            </div>
                        </div>

                        <div className={`eligibility-card ${myStats.eligibility.bCertificate ? 'eligible' : 'not-eligible'}`}>
                            <div className="eligibility-icon">
                                {myStats.eligibility.bCertificate ? '✓' : '✗'}
                            </div>
                            <div className="eligibility-info">
                                <span className="eligibility-title">B Certificate</span>
                                <span className="eligibility-threshold">
                                    Required: {myStats.thresholds.B_CERTIFICATE}%
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Tabs */}
            <div className="attendance-tabs">
                <button
                    className={`tab ${activeTab === 'stats' ? 'active' : ''}`}
                    onClick={() => setActiveTab('stats')}
                >
                    Monthly Statistics
                </button>
                <button
                    className={`tab ${activeTab === 'history' ? 'active' : ''}`}
                    onClick={() => setActiveTab('history')}
                >
                    Attendance History
                </button>
            </div>

            {/* Tab Content */}
            <div className="tab-content">
                {/* Statistics Tab */}
                {activeTab === 'stats' && (
                    <div className="stats-tab">
                        <div className="section-header">
                            <h2>Monthly Breakdown</h2>
                            <select
                                value={selectedYear}
                                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                                className="year-select"
                            >
                                {years.map((year) => (
                                    <option key={year} value={year}>{year}</option>
                                ))}
                            </select>
                        </div>

                        {isLoading ? (
                            <div className="loading-state">
                                <div className="spinner"></div>
                                <p>Loading statistics...</p>
                            </div>
                        ) : (
                            <div className="monthly-grid">
                                {myStats?.monthlyBreakdown.map((month) => (
                                    <div key={month.month} className="month-card">
                                        <div className="month-header">
                                            <span className="month-name">{getMonthName(month.month)}</span>
                                            <span className={`month-percentage ${month.percentage >= 75 ? 'good' : 'low'}`}>
                                                {month.percentage}%
                                            </span>
                                        </div>
                                        <div className="month-bar">
                                            <div
                                                className="month-bar-fill"
                                                style={{ width: `${month.percentage}%` }}
                                            />
                                        </div>
                                        <div className="month-details">
                                            <span className="detail present">
                                                <span className="dot"></span>
                                                {month.present} Present
                                            </span>
                                            <span className="detail late">
                                                <span className="dot"></span>
                                                {month.late} Late
                                            </span>
                                            <span className="detail absent">
                                                <span className="dot"></span>
                                                {month.absent} Absent
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* History Tab */}
                {activeTab === 'history' && (
                    <div className="history-tab">
                        <div className="section-header">
                            <h2>Attendance Records</h2>
                            <select
                                value={filterType}
                                onChange={(e) => {
                                    setFilterType(e.target.value as AttendanceType | '');
                                    setCurrentPage(1);
                                }}
                                className="filter-select"
                            >
                                <option value="">All Types</option>
                                {Object.entries(AttendanceTypeDisplayNames).map(([key, value]) => (
                                    <option key={key} value={key}>{value}</option>
                                ))}
                            </select>
                        </div>

                        {isLoading ? (
                            <div className="loading-state">
                                <div className="spinner"></div>
                                <p>Loading attendance...</p>
                            </div>
                        ) : myAttendance.length === 0 ? (
                            <div className="empty-state">
                                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                    <line x1="16" y1="2" x2="16" y2="6" />
                                    <line x1="8" y1="2" x2="8" y2="6" />
                                    <line x1="3" y1="10" x2="21" y2="10" />
                                </svg>
                                <h3>No Attendance Records</h3>
                                <p>Your attendance records will appear here</p>
                            </div>
                        ) : (
                            <>
                                <div className="attendance-list">
                                    {myAttendance.map((record) => (
                                        <div key={record.id} className="attendance-item">
                                            <div className="item-date">
                                                <span className="date-day">
                                                    {new Date(record.date).getDate()}
                                                </span>
                                                <span className="date-month">
                                                    {new Date(record.date).toLocaleDateString('en-IN', { month: 'short' })}
                                                </span>
                                            </div>
                                            <div className="item-details">
                                                <span className="item-type">
                                                    {AttendanceTypeDisplayNames[record.type]}
                                                </span>
                                                <span className="item-meta">
                                                    {formatDate(record.date)}
                                                    {record.drillType && ` • ${record.drillType}`}
                                                </span>
                                            </div>
                                            <div
                                                className="item-status"
                                                style={{
                                                    background: AttendanceStatusColors[record.status].bg,
                                                    color: AttendanceStatusColors[record.status].text,
                                                }}
                                            >
                                                {AttendanceStatusDisplayNames[record.status]}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Pagination */}
                                {myAttendanceMeta && myAttendanceMeta.totalPages > 1 && (
                                    <div className="pagination">
                                        <button
                                            disabled={!myAttendanceMeta.hasPreviousPage}
                                            onClick={() => setCurrentPage((p) => p - 1)}
                                        >
                                            Previous
                                        </button>
                                        <span className="page-info">
                                            Page {myAttendanceMeta.page} of {myAttendanceMeta.totalPages}
                                        </span>
                                        <button
                                            disabled={!myAttendanceMeta.hasNextPage}
                                            onClick={() => setCurrentPage((p) => p + 1)}
                                        >
                                            Next
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )}
            </div>

            {/* Error Display */}
            {error && (
                <div className="error-toast">
                    <p>{error}</p>
                </div>
            )}
        </div>
    );
};

export default AttendancePage;
