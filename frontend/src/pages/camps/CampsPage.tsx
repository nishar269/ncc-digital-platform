import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    fetchCamps,
    fetchMyApplications,
    applyForCamp,
    withdrawApplication,
    setFilters,
    clearSuccessMessage,
    clearCampsError,
} from '../../store/slices/campsSlice';
import {
    Camp,
    CampStatus,
    CampStatusDisplayNames,
    CampStatusColors,
    CampTypes,
    ApplicationStatus,
    ApplicationStatusDisplayNames,
    ApplicationStatusColors,
} from '../../types';
import './CampsPage.css';

const CampsPage: React.FC = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { user } = useAppSelector((state) => state.auth);
    const {
        camps,
        campsMeta,
        myApplications,
        filters,
        isLoading,
        isSubmitting,
        error,
        successMessage,
    } = useAppSelector((state) => state.camps);

    const [activeTab, setActiveTab] = useState<'browse' | 'applications'>('browse');
    const [currentPage, setCurrentPage] = useState(1);
    const [showApplyModal, setShowApplyModal] = useState(false);
    const [selectedCamp, setSelectedCamp] = useState<Camp | null>(null);
    const [applyRemarks, setApplyRemarks] = useState('');

    const isANO = user?.role === 'ANO' || user?.role === 'SUPER_ADMIN';

    useEffect(() => {
        dispatch(fetchCamps({
            page: currentPage,
            ...filters,
        }));
        dispatch(fetchMyApplications());
    }, [dispatch, currentPage, filters]);

    useEffect(() => {
        if (successMessage || error) {
            const timer = setTimeout(() => {
                dispatch(clearSuccessMessage());
                dispatch(clearCampsError());
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [successMessage, error, dispatch]);

    const formatDate = (dateString: string): string => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const formatDateRange = (start: string, end: string): string => {
        const startDate = new Date(start);
        const endDate = new Date(end);
        const startFormatted = startDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
        const endFormatted = endDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
        return `${startFormatted} - ${endFormatted}`;
    };

    const getDaysUntil = (dateString: string): string => {
        const date = new Date(dateString);
        const now = new Date();
        const diff = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        if (diff < 0) return 'Past';
        if (diff === 0) return 'Today';
        if (diff === 1) return 'Tomorrow';
        return `In ${diff} days`;
    };

    const getCampTypeName = (type: string): string => {
        const found = CampTypes.find((t) => t.value === type);
        return found ? found.label : type;
    };

    const isApplied = (campId: string): boolean => {
        return myApplications.some((app) => app.campId === campId);
    };

    const getApplicationStatus = (campId: string): ApplicationStatus | null => {
        const app = myApplications.find((a) => a.campId === campId);
        return app?.status || null;
    };

    const canApply = (camp: Camp): boolean => {
        if (camp.status !== CampStatus.UPCOMING) return false;
        if (isApplied(camp.id)) return false;
        const now = new Date();
        if (camp.registrationEnd && new Date(camp.registrationEnd) < now) return false;
        if (camp.registrationStart && new Date(camp.registrationStart) > now) return false;
        return true;
    };

    const handleApply = async () => {
        if (!selectedCamp) return;
        await dispatch(applyForCamp({
            campId: selectedCamp.id,
            data: applyRemarks ? { remarks: applyRemarks } : undefined,
        }));
        setShowApplyModal(false);
        setSelectedCamp(null);
        setApplyRemarks('');
    };

    const handleWithdraw = async (applicationId: string) => {
        if (confirm('Are you sure you want to withdraw this application?')) {
            await dispatch(withdrawApplication(applicationId));
        }
    };

    const openApplyModal = (camp: Camp) => {
        setSelectedCamp(camp);
        setShowApplyModal(true);
    };

    return (
        <div className="camps-page">
            {/* Header */}
            <div className="camps-header">
                <div className="header-content">
                    <h1>Camps & Training</h1>
                    <p>Browse and apply for NCC camps</p>
                </div>
                {isANO && (
                    <button
                        className="btn-create"
                        onClick={() => navigate('/camps/new')}
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="12" y1="5" x2="12" y2="19" />
                            <line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                        Create Camp
                    </button>
                )}
            </div>

            {/* Tabs */}
            <div className="camps-tabs">
                <button
                    className={`tab ${activeTab === 'browse' ? 'active' : ''}`}
                    onClick={() => setActiveTab('browse')}
                >
                    Browse Camps
                </button>
                <button
                    className={`tab ${activeTab === 'applications' ? 'active' : ''}`}
                    onClick={() => setActiveTab('applications')}
                >
                    My Applications
                    {myApplications.length > 0 && (
                        <span className="badge">{myApplications.length}</span>
                    )}
                </button>
            </div>

            {/* Browse Tab */}
            {activeTab === 'browse' && (
                <div className="browse-tab">
                    {/* Filters */}
                    <div className="filters-bar">
                        <select
                            value={filters.type || ''}
                            onChange={(e) => {
                                dispatch(setFilters({ type: e.target.value || undefined }));
                                setCurrentPage(1);
                            }}
                        >
                            <option value="">All Types</option>
                            {CampTypes.map((type) => (
                                <option key={type.value} value={type.value}>
                                    {type.label}
                                </option>
                            ))}
                        </select>

                        <select
                            value={filters.status || ''}
                            onChange={(e) => {
                                dispatch(setFilters({ status: (e.target.value as CampStatus) || undefined }));
                                setCurrentPage(1);
                            }}
                        >
                            <option value="">All Status</option>
                            {Object.entries(CampStatusDisplayNames).map(([key, value]) => (
                                <option key={key} value={key}>{value}</option>
                            ))}
                        </select>

                        <input
                            type="text"
                            placeholder="Search camps..."
                            value={filters.search || ''}
                            onChange={(e) => {
                                dispatch(setFilters({ search: e.target.value || undefined }));
                                setCurrentPage(1);
                            }}
                        />
                    </div>

                    {/* Camps Grid */}
                    {isLoading ? (
                        <div className="loading-state">
                            <div className="spinner"></div>
                            <p>Loading camps...</p>
                        </div>
                    ) : camps.length === 0 ? (
                        <div className="empty-state">
                            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                <path d="M12 3l9 4.5v9L12 21l-9-4.5v-9L12 3z" />
                                <path d="M12 12l9-4.5" />
                                <path d="M12 12v9" />
                                <path d="M12 12L3 7.5" />
                            </svg>
                            <h3>No Camps Found</h3>
                            <p>Check back later for upcoming camps</p>
                        </div>
                    ) : (
                        <div className="camps-grid">
                            {camps.map((camp) => {
                                const appStatus = getApplicationStatus(camp.id);

                                return (
                                    <div key={camp.id} className="camp-card">
                                        <div className="camp-header">
                                            <span
                                                className="camp-type"
                                                style={{
                                                    background: CampStatusColors[camp.status].bg,
                                                    color: CampStatusColors[camp.status].text
                                                }}
                                            >
                                                {getCampTypeName(camp.type)}
                                            </span>
                                            <span
                                                className="camp-status"
                                                style={{
                                                    background: CampStatusColors[camp.status].bg,
                                                    color: CampStatusColors[camp.status].text
                                                }}
                                            >
                                                {CampStatusDisplayNames[camp.status]}
                                            </span>
                                        </div>

                                        <h3 className="camp-name">{camp.name}</h3>

                                        <div className="camp-meta">
                                            <div className="meta-item">
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                                    <line x1="16" y1="2" x2="16" y2="6" />
                                                    <line x1="8" y1="2" x2="8" y2="6" />
                                                    <line x1="3" y1="10" x2="21" y2="10" />
                                                </svg>
                                                <span>{formatDateRange(camp.startDate, camp.endDate)}</span>
                                            </div>
                                            {camp.location && (
                                                <div className="meta-item">
                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                                        <circle cx="12" cy="10" r="3" />
                                                    </svg>
                                                    <span>{camp.location}</span>
                                                </div>
                                            )}
                                        </div>

                                        {camp.description && (
                                            <p className="camp-description">
                                                {camp.description.length > 100
                                                    ? camp.description.substring(0, 100) + '...'
                                                    : camp.description}
                                            </p>
                                        )}

                                        <div className="camp-stats">
                                            {camp.maxParticipants && (
                                                <div className="stat">
                                                    <span className="stat-value">
                                                        {camp.slotsRemaining ?? '—'}
                                                    </span>
                                                    <span className="stat-label">Slots Left</span>
                                                </div>
                                            )}
                                            {camp.status === CampStatus.UPCOMING && (
                                                <div className="stat">
                                                    <span className="stat-value countdown">
                                                        {getDaysUntil(camp.startDate)}
                                                    </span>
                                                    <span className="stat-label">Starts</span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="camp-actions">
                                            {appStatus ? (
                                                <div
                                                    className="applied-badge"
                                                    style={{
                                                        background: ApplicationStatusColors[appStatus].bg,
                                                        color: ApplicationStatusColors[appStatus].text,
                                                    }}
                                                >
                                                    {ApplicationStatusDisplayNames[appStatus]}
                                                </div>
                                            ) : canApply(camp) ? (
                                                <button
                                                    className="btn-apply"
                                                    onClick={() => openApplyModal(camp)}
                                                    disabled={isSubmitting}
                                                >
                                                    Apply Now
                                                </button>
                                            ) : (
                                                <span className="closed-label">
                                                    {camp.status !== CampStatus.UPCOMING
                                                        ? 'Applications Closed'
                                                        : 'Not Available'}
                                                </span>
                                            )}
                                            <button
                                                className="btn-details"
                                                onClick={() => navigate(`/camps/${camp.id}`)}
                                            >
                                                View Details
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Pagination */}
                    {campsMeta && campsMeta.totalPages > 1 && (
                        <div className="pagination">
                            <button
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage((p) => p - 1)}
                            >
                                Previous
                            </button>
                            <span className="page-info">
                                Page {campsMeta.page} of {campsMeta.totalPages}
                            </span>
                            <button
                                disabled={currentPage >= campsMeta.totalPages}
                                onClick={() => setCurrentPage((p) => p + 1)}
                            >
                                Next
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Applications Tab */}
            {activeTab === 'applications' && (
                <div className="applications-tab">
                    {myApplications.length === 0 ? (
                        <div className="empty-state">
                            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                                <line x1="16" y1="13" x2="8" y2="13" />
                                <line x1="16" y1="17" x2="8" y2="17" />
                            </svg>
                            <h3>No Applications</h3>
                            <p>You haven't applied for any camps yet</p>
                            <button
                                className="btn-browse"
                                onClick={() => setActiveTab('browse')}
                            >
                                Browse Camps
                            </button>
                        </div>
                    ) : (
                        <div className="applications-list">
                            {myApplications.map((app) => (
                                <div key={app.id} className="application-card">
                                    <div className="application-header">
                                        <h3>{app.camp?.name || 'Camp'}</h3>
                                        <span
                                            className="application-status"
                                            style={{
                                                background: ApplicationStatusColors[app.status].bg,
                                                color: ApplicationStatusColors[app.status].text,
                                            }}
                                        >
                                            {ApplicationStatusDisplayNames[app.status]}
                                        </span>
                                    </div>

                                    <div className="application-details">
                                        <div className="detail">
                                            <span className="label">Applied On:</span>
                                            <span className="value">{formatDate(app.appliedAt)}</span>
                                        </div>
                                        {app.camp && (
                                            <div className="detail">
                                                <span className="label">Camp Dates:</span>
                                                <span className="value">
                                                    {formatDateRange(app.camp.startDate, app.camp.endDate)}
                                                </span>
                                            </div>
                                        )}
                                        {app.attendancePerc !== undefined && (
                                            <div className="detail">
                                                <span className="label">Your Attendance:</span>
                                                <span className="value">{app.attendancePerc}%</span>
                                            </div>
                                        )}
                                        {app.remarks && (
                                            <div className="detail">
                                                <span className="label">Remarks:</span>
                                                <span className="value">{app.remarks}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="application-actions">
                                        {app.camp && (
                                            <button
                                                className="btn-view"
                                                onClick={() => navigate(`/camps/${app.campId}`)}
                                            >
                                                View Camp
                                            </button>
                                        )}
                                        {app.status === ApplicationStatus.PENDING && (
                                            <button
                                                className="btn-withdraw"
                                                onClick={() => handleWithdraw(app.id)}
                                                disabled={isSubmitting}
                                            >
                                                Withdraw
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Apply Modal */}
            {showApplyModal && selectedCamp && (
                <div className="modal-overlay" onClick={() => setShowApplyModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Apply for Camp</h2>
                            <button
                                className="modal-close"
                                onClick={() => setShowApplyModal(false)}
                            >
                                ×
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="camp-preview">
                                <h3>{selectedCamp.name}</h3>
                                <p>{formatDateRange(selectedCamp.startDate, selectedCamp.endDate)}</p>
                                {selectedCamp.location && <p>{selectedCamp.location}</p>}
                            </div>

                            {selectedCamp.eligibilityRules && (
                                <div className="eligibility-info">
                                    <h4>Eligibility Requirements</h4>
                                    {selectedCamp.eligibilityRules.minAttendancePerc && (
                                        <p>• Minimum {selectedCamp.eligibilityRules.minAttendancePerc}% attendance required</p>
                                    )}
                                    {selectedCamp.eligibilityRules.eligibleWings?.length ? (
                                        <p>• Wings: {selectedCamp.eligibilityRules.eligibleWings.join(', ')}</p>
                                    ) : null}
                                    {selectedCamp.eligibilityRules.kitRequirements?.length ? (
                                        <div className="kit-requirements">
                                            <p>• Kit Requirements:</p>
                                            <ul>
                                                {selectedCamp.eligibilityRules.kitRequirements.map((item, i) => (
                                                    <li key={i}>{item}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    ) : null}
                                </div>
                            )}

                            <div className="form-group">
                                <label>Remarks (Optional)</label>
                                <textarea
                                    placeholder="Any additional information..."
                                    value={applyRemarks}
                                    onChange={(e) => setApplyRemarks(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button
                                className="btn-cancel"
                                onClick={() => setShowApplyModal(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn-submit"
                                onClick={handleApply}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? 'Submitting...' : 'Submit Application'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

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

export default CampsPage;
