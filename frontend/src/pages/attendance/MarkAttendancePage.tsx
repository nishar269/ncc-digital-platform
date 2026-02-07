import React, { useEffect, useState, useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    fetchMarkingData,
    bulkMarkAttendance,
    syncOfflineAttendance,
    checkOfflineCount,
    setSelectedDate,
    setSelectedType,
    clearSuccessMessage,
    clearAttendanceError,
} from '../../store/slices/attendanceSlice';
import {
    AttendanceType,
    AttendanceStatus,
    AttendanceTypeDisplayNames,
    AttendanceStatusDisplayNames,
    BulkAttendanceItem,
} from '../../types';
import './MarkAttendancePage.css';

const MarkAttendancePage: React.FC = () => {
    const dispatch = useAppDispatch();
    const {
        markingData,
        selectedDate,
        selectedType,
        offlineCount,
        isSyncing,
        isLoading,
        isMarking,
        error,
        successMessage,
    } = useAppSelector((state) => state.attendance);

    const [attendanceMap, setAttendanceMap] = useState<Map<string, AttendanceStatus>>(new Map());
    const [remarksMap, setRemarksMap] = useState<Map<string, string>>(new Map());
    const [searchTerm, setSearchTerm] = useState('');
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    // Initialize and handle online/offline status
    useEffect(() => {
        dispatch(checkOfflineCount());

        const handleOnline = () => {
            setIsOnline(true);
            // Auto-sync when coming back online
            dispatch(syncOfflineAttendance());
        };

        const handleOffline = () => {
            setIsOnline(false);
        };

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, [dispatch]);

    // Fetch data when date or type changes
    useEffect(() => {
        if (selectedDate && selectedType) {
            dispatch(fetchMarkingData({ date: selectedDate, type: selectedType }));
        }
    }, [dispatch, selectedDate, selectedType]);

    // Initialize attendance map from fetched data
    useEffect(() => {
        if (markingData) {
            const newMap = new Map<string, AttendanceStatus>();
            markingData.cadets.forEach((cadet) => {
                if (cadet.attendance) {
                    newMap.set(cadet.id, cadet.attendance.status);
                }
            });
            setAttendanceMap(newMap);
        }
    }, [markingData]);

    // Clear messages after timeout
    useEffect(() => {
        if (successMessage || error) {
            const timer = setTimeout(() => {
                dispatch(clearSuccessMessage());
                dispatch(clearAttendanceError());
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [successMessage, error, dispatch]);

    const handleStatusChange = (cadetId: string, status: AttendanceStatus) => {
        setAttendanceMap((prev) => {
            const newMap = new Map(prev);
            newMap.set(cadetId, status);
            return newMap;
        });
    };

    const handleRemarksChange = (cadetId: string, remarks: string) => {
        setRemarksMap((prev) => {
            const newMap = new Map(prev);
            newMap.set(cadetId, remarks);
            return newMap;
        });
    };

    const handleMarkAll = (status: AttendanceStatus) => {
        const newMap = new Map<string, AttendanceStatus>();
        markingData?.cadets.forEach((cadet) => {
            if (!cadet.attendance) {
                newMap.set(cadet.id, status);
            }
        });
        setAttendanceMap((prev) => {
            const combined = new Map(prev);
            newMap.forEach((val, key) => combined.set(key, val));
            return combined;
        });
    };

    const handleSubmit = async () => {
        if (!markingData) return;

        const attendances: BulkAttendanceItem[] = [];

        markingData.cadets.forEach((cadet) => {
            const status = attendanceMap.get(cadet.id);
            if (status && !cadet.attendance) {
                attendances.push({
                    userId: cadet.id,
                    status,
                    remarks: remarksMap.get(cadet.id),
                });
            }
        });

        if (attendances.length === 0) {
            return;
        }

        await dispatch(bulkMarkAttendance({
            date: selectedDate,
            type: selectedType,
            attendances,
        }));

        // Refresh data
        dispatch(fetchMarkingData({ date: selectedDate, type: selectedType }));
    };

    const handleSync = () => {
        dispatch(syncOfflineAttendance());
    };

    const filteredCadets = markingData?.cadets.filter((cadet) => {
        const search = searchTerm.toLowerCase();
        return (
            cadet.firstName.toLowerCase().includes(search) ||
            cadet.lastName.toLowerCase().includes(search) ||
            cadet.regimentalNumber.toLowerCase().includes(search)
        );
    }) || [];

    const unmarkedCount = markingData?.cadets.filter((c) => !c.attendance).length || 0;
    const newMarkedCount = Array.from(attendanceMap.entries()).filter(
        ([id]) => !markingData?.cadets.find((c) => c.id === id)?.attendance
    ).length;

    return (
        <div className="mark-attendance-page">
            {/* Header */}
            <div className="page-header">
                <div className="header-content">
                    <h1>Mark Attendance</h1>
                    <p>Record attendance for today's parade/drill</p>
                </div>
                <div className="header-actions">
                    {/* Online/Offline Status */}
                    <div className={`online-status ${isOnline ? 'online' : 'offline'}`}>
                        <span className="status-dot"></span>
                        {isOnline ? 'Online' : 'Offline'}
                    </div>

                    {/* Offline Sync Button */}
                    {offlineCount > 0 && (
                        <button
                            className="btn-sync"
                            onClick={handleSync}
                            disabled={!isOnline || isSyncing}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="23 4 23 10 17 10" />
                                <polyline points="1 20 1 14 7 14" />
                                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                            </svg>
                            {isSyncing ? 'Syncing...' : `Sync (${offlineCount})`}
                        </button>
                    )}
                </div>
            </div>

            {/* Date & Type Selection */}
            <div className="selection-bar">
                <div className="selection-group">
                    <label>Date</label>
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => dispatch(setSelectedDate(e.target.value))}
                        max={new Date().toISOString().split('T')[0]}
                    />
                </div>
                <div className="selection-group">
                    <label>Parade Type</label>
                    <select
                        value={selectedType}
                        onChange={(e) => dispatch(setSelectedType(e.target.value as AttendanceType))}
                    >
                        {Object.entries(AttendanceTypeDisplayNames).map(([key, value]) => (
                            <option key={key} value={key}>{value}</option>
                        ))}
                    </select>
                </div>
                <div className="selection-group search">
                    <label>Search</label>
                    <input
                        type="text"
                        placeholder="Search by name or reg. no..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Summary Cards */}
            {markingData && (
                <div className="summary-cards">
                    <div className="summary-card">
                        <span className="summary-value">{markingData.summary.totalCadets}</span>
                        <span className="summary-label">Total Cadets</span>
                    </div>
                    <div className="summary-card present">
                        <span className="summary-value">{markingData.summary.presentCount}</span>
                        <span className="summary-label">Present</span>
                    </div>
                    <div className="summary-card absent">
                        <span className="summary-value">{markingData.summary.absentCount}</span>
                        <span className="summary-label">Absent</span>
                    </div>
                    <div className="summary-card late">
                        <span className="summary-value">{markingData.summary.lateCount}</span>
                        <span className="summary-label">Late</span>
                    </div>
                    <div className="summary-card unmarked">
                        <span className="summary-value">{unmarkedCount}</span>
                        <span className="summary-label">Unmarked</span>
                    </div>
                </div>
            )}

            {/* Quick Actions */}
            <div className="quick-actions">
                <span className="action-label">Quick Mark All Unmarked:</span>
                <button
                    className="quick-btn present"
                    onClick={() => handleMarkAll(AttendanceStatus.PRESENT)}
                    disabled={unmarkedCount === 0}
                >
                    All Present
                </button>
                <button
                    className="quick-btn absent"
                    onClick={() => handleMarkAll(AttendanceStatus.ABSENT)}
                    disabled={unmarkedCount === 0}
                >
                    All Absent
                </button>
            </div>

            {/* Cadets List */}
            {isLoading ? (
                <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Loading cadets...</p>
                </div>
            ) : filteredCadets.length === 0 ? (
                <div className="empty-state">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                    <h3>No Cadets Found</h3>
                    <p>
                        {searchTerm
                            ? 'No cadets match your search criteria'
                            : 'No cadets available for marking'}
                    </p>
                </div>
            ) : (
                <div className="cadets-list">
                    {filteredCadets.map((cadet) => {
                        const currentStatus = attendanceMap.get(cadet.id) || cadet.attendance?.status;
                        const isAlreadyMarked = !!cadet.attendance;

                        return (
                            <div
                                key={cadet.id}
                                className={`cadet-card ${isAlreadyMarked ? 'marked' : ''}`}
                            >
                                <div className="cadet-avatar">
                                    {cadet.profileImage ? (
                                        <img src={cadet.profileImage} alt="" />
                                    ) : (
                                        <div className="avatar-placeholder">
                                            {cadet.firstName[0]}{cadet.lastName[0]}
                                        </div>
                                    )}
                                </div>
                                <div className="cadet-info">
                                    <h4>{cadet.firstName} {cadet.lastName}</h4>
                                    <p>
                                        {cadet.regimentalNumber}
                                        {cadet.wing && ` • ${cadet.wing}`}
                                        {cadet.rank && ` • ${cadet.rank}`}
                                    </p>
                                </div>
                                <div className="cadet-status">
                                    {isAlreadyMarked ? (
                                        <div className={`status-badge ${currentStatus?.toLowerCase()}`}>
                                            {currentStatus && AttendanceStatusDisplayNames[currentStatus]}
                                            <span className="marked-label">✓ Saved</span>
                                        </div>
                                    ) : (
                                        <div className="status-buttons">
                                            {Object.values(AttendanceStatus).map((status) => (
                                                <button
                                                    key={status}
                                                    className={`status-btn ${status.toLowerCase()} ${currentStatus === status ? 'active' : ''}`}
                                                    onClick={() => handleStatusChange(cadet.id, status)}
                                                >
                                                    {status[0]}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Submit Footer */}
            <div className="submit-footer">
                <div className="submit-info">
                    <span className="changes-count">
                        {newMarkedCount > 0 && `${newMarkedCount} new records to save`}
                    </span>
                    {!isOnline && (
                        <span className="offline-notice">
                            Records will be saved offline
                        </span>
                    )}
                </div>
                <button
                    className="btn-submit"
                    onClick={handleSubmit}
                    disabled={isMarking || newMarkedCount === 0}
                >
                    {isMarking ? (
                        <>
                            <div className="btn-spinner"></div>
                            Saving...
                        </>
                    ) : (
                        <>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="20 6 9 17 4 12" />
                            </svg>
                            Save Attendance
                        </>
                    )}
                </button>
            </div>

            {/* Toast Messages */}
            {successMessage && (
                <div className="toast success">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                        <polyline points="22 4 12 14.01 9 11.01" />
                    </svg>
                    {successMessage}
                </div>
            )}

            {error && (
                <div className="toast error">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    {error}
                </div>
            )}
        </div>
    );
};

export default MarkAttendancePage;
