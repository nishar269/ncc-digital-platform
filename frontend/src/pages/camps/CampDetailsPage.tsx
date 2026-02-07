import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    fetchCampById,
    fetchCampApplications,
    fetchCampStats,
    processApplication,
    cancelCamp,
    clearCampsError,
    clearSuccessMessage,
} from '../../store/slices/campsSlice';
import {
    Camp,
    CampApplication,
    CampStatus,
    CampStatusDisplayNames,
    CampStatusColors,
    ApplicationStatus,
    ApplicationStatusDisplayNames,
    ApplicationStatusColors,
    CampTypes,
    UserRole,
} from '../../types';
import './CampDetailsPage.css';

const CampDetailsPage: React.FC = () => {
    const { campId } = useParams<{ campId: string }>();
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const { user } = useAppSelector((state) => state.auth);
    const {
        selectedCamp,
        campApplications,
        campApplicationsMeta,
        campStats,
        isLoading,
        isSubmitting,
        error,
        successMessage,
    } = useAppSelector((state) => state.camps);

    const [activeTab, setActiveTab] = useState<'details' | 'applications' | 'stats'>('details');
    const [applicationFilter, setApplicationFilter] = useState<ApplicationStatus | ''>('');
    const [processModalOpen, setProcessModalOpen] = useState(false);
    const [selectedApplication, setSelectedApplication] = useState<CampApplication | null>(null);
    const [processStatus, setProcessStatus] = useState<ApplicationStatus>(ApplicationStatus.APPROVED);
    const [processRemarks, setProcessRemarks] = useState('');
    const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

    const isAdmin = user?.role === UserRole.ANO || user?.role === UserRole.SUPER_ADMIN;

    useEffect(() => {
        if (campId) {
            dispatch(fetchCampById(campId));
            if (isAdmin) {
                dispatch(fetchCampApplications({ campId }));
                dispatch(fetchCampStats(campId));
            }
        }
    }, [campId, dispatch, isAdmin]);

    useEffect(() => {
        if (successMessage) {
            const timer = setTimeout(() => {
                dispatch(clearSuccessMessage());
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [successMessage, dispatch]);

    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => {
                dispatch(clearCampsError());
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [error, dispatch]);

    // Formatting helpers
    const formatDate = (dateString: string): string => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const formatDateTime = (dateString: string): string => {
        return new Date(dateString).toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getCampTypeName = (type: string): string => {
        const campType = CampTypes.find(ct => ct.value === type);
        return campType ? campType.label : type;
    };

    // Handle application processing
    const handleProcessApplication = async () => {
        if (!selectedApplication) return;

        await dispatch(processApplication({
            applicationId: selectedApplication.id,
            data: {
                status: processStatus,
                remarks: processRemarks || undefined,
            },
        }));

        setProcessModalOpen(false);
        setSelectedApplication(null);
        setProcessRemarks('');

        // Refresh applications
        if (campId) {
            dispatch(fetchCampApplications({ campId }));
            dispatch(fetchCampStats(campId));
        }
    };

    const openProcessModal = (application: CampApplication, defaultStatus: ApplicationStatus) => {
        setSelectedApplication(application);
        setProcessStatus(defaultStatus);
        setProcessRemarks('');
        setProcessModalOpen(true);
    };

    // Handle camp cancellation
    const handleCancelCamp = async () => {
        if (!campId) return;
        await dispatch(cancelCamp(campId));
        setConfirmCancelOpen(false);
        navigate('/camps');
    };

    // Filter applications
    const filteredApplications = applicationFilter
        ? campApplications.filter(app => app.status === applicationFilter)
        : campApplications;

    if (isLoading && !selectedCamp) {
        return (
            <div className="camp-details-loading">
                <div className="loading-spinner"></div>
                <p>Loading camp details...</p>
            </div>
        );
    }

    if (!selectedCamp) {
        return (
            <div className="camp-details-error">
                <h2>Camp Not Found</h2>
                <p>The camp you're looking for doesn't exist or has been removed.</p>
                <button onClick={() => navigate('/camps')} className="btn btn-primary">
                    Back to Camps
                </button>
            </div>
        );
    }

    return (
        <div className="camp-details-page">
            {/* Header */}
            <div className="camp-details-header">
                <button onClick={() => navigate('/camps')} className="back-button">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M19 12H5M12 19l-7-7 7-7" />
                    </svg>
                    Back to Camps
                </button>

                <div className="camp-header-content">
                    <div className="camp-header-left">
                        <div className="camp-type-badge">{getCampTypeName(selectedCamp.type)}</div>
                        <h1>{selectedCamp.name}</h1>
                        <div
                            className="camp-status-badge"
                            style={{
                                backgroundColor: CampStatusColors[selectedCamp.status].bg,
                                color: CampStatusColors[selectedCamp.status].text,
                            }}
                        >
                            {CampStatusDisplayNames[selectedCamp.status]}
                        </div>
                    </div>

                    {isAdmin && selectedCamp.status === CampStatus.UPCOMING && (
                        <div className="camp-header-actions">
                            <button
                                onClick={() => navigate(`/camps/${campId}/edit`)}
                                className="btn btn-secondary"
                            >
                                Edit Camp
                            </button>
                            <button
                                onClick={() => setConfirmCancelOpen(true)}
                                className="btn btn-danger"
                            >
                                Cancel Camp
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Messages */}
            {successMessage && (
                <div className="success-message">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                        <path d="M22 4L12 14.01l-3-3" />
                    </svg>
                    {successMessage}
                </div>
            )}

            {error && (
                <div className="error-message">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M15 9l-6 6M9 9l6 6" />
                    </svg>
                    {error}
                </div>
            )}

            {/* Tabs */}
            <div className="camp-tabs">
                <button
                    className={`tab-button ${activeTab === 'details' ? 'active' : ''}`}
                    onClick={() => setActiveTab('details')}
                >
                    Details
                </button>
                {isAdmin && (
                    <>
                        <button
                            className={`tab-button ${activeTab === 'applications' ? 'active' : ''}`}
                            onClick={() => setActiveTab('applications')}
                        >
                            Applications
                            {campStats && (
                                <span className="tab-badge">{campStats.totalApplications}</span>
                            )}
                        </button>
                        <button
                            className={`tab-button ${activeTab === 'stats' ? 'active' : ''}`}
                            onClick={() => setActiveTab('stats')}
                        >
                            Statistics
                        </button>
                    </>
                )}
            </div>

            {/* Tab Content */}
            <div className="camp-tab-content">
                {/* Details Tab */}
                {activeTab === 'details' && (
                    <div className="camp-details-content">
                        <div className="details-grid">
                            <div className="detail-card">
                                <h3>Camp Information</h3>
                                <div className="detail-item">
                                    <span className="detail-label">Type</span>
                                    <span className="detail-value">{getCampTypeName(selectedCamp.type)}</span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Location</span>
                                    <span className="detail-value">{selectedCamp.location || 'TBD'}</span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Start Date</span>
                                    <span className="detail-value">{formatDate(selectedCamp.startDate)}</span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">End Date</span>
                                    <span className="detail-value">{formatDate(selectedCamp.endDate)}</span>
                                </div>
                                {selectedCamp.maxParticipants && (
                                    <div className="detail-item">
                                        <span className="detail-label">Max Participants</span>
                                        <span className="detail-value">{selectedCamp.maxParticipants}</span>
                                    </div>
                                )}
                            </div>

                            <div className="detail-card">
                                <h3>Registration</h3>
                                <div className="detail-item">
                                    <span className="detail-label">Registration Start</span>
                                    <span className="detail-value">
                                        {selectedCamp.registrationStart
                                            ? formatDate(selectedCamp.registrationStart)
                                            : 'Not Set'}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Registration End</span>
                                    <span className="detail-value">
                                        {selectedCamp.registrationEnd
                                            ? formatDate(selectedCamp.registrationEnd)
                                            : 'Not Set'}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Applications</span>
                                    <span className="detail-value">{selectedCamp.applicationCount || 0}</span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Approved</span>
                                    <span className="detail-value">{selectedCamp.approvedCount || 0}</span>
                                </div>
                                {selectedCamp.slotsRemaining !== null && (
                                    <div className="detail-item">
                                        <span className="detail-label">Slots Remaining</span>
                                        <span className="detail-value slots-remaining">
                                            {selectedCamp.slotsRemaining}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {selectedCamp.eligibilityRules && (
                                <div className="detail-card eligibility-card">
                                    <h3>Eligibility Requirements</h3>
                                    {selectedCamp.eligibilityRules.minAttendancePerc && (
                                        <div className="detail-item">
                                            <span className="detail-label">Minimum Attendance</span>
                                            <span className="detail-value">
                                                {selectedCamp.eligibilityRules.minAttendancePerc}%
                                            </span>
                                        </div>
                                    )}
                                    {selectedCamp.eligibilityRules.eligibleWings && (
                                        <div className="detail-item">
                                            <span className="detail-label">Eligible Wings</span>
                                            <span className="detail-value">
                                                {selectedCamp.eligibilityRules.eligibleWings.join(', ')}
                                            </span>
                                        </div>
                                    )}
                                    {selectedCamp.eligibilityRules.kitRequirements && (
                                        <div className="detail-item full-width">
                                            <span className="detail-label">Kit Requirements</span>
                                            <ul className="kit-list">
                                                {selectedCamp.eligibilityRules.kitRequirements.map((item, idx) => (
                                                    <li key={idx}>{item}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            )}

                            {selectedCamp.description && (
                                <div className="detail-card description-card">
                                    <h3>Description</h3>
                                    <p>{selectedCamp.description}</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Applications Tab */}
                {activeTab === 'applications' && isAdmin && (
                    <div className="applications-content">
                        {/* Filter */}
                        <div className="applications-toolbar">
                            <div className="filter-group">
                                <label>Filter by Status:</label>
                                <select
                                    value={applicationFilter}
                                    onChange={(e) => setApplicationFilter(e.target.value as ApplicationStatus | '')}
                                >
                                    <option value="">All Applications</option>
                                    {Object.values(ApplicationStatus).map(status => (
                                        <option key={status} value={status}>
                                            {ApplicationStatusDisplayNames[status]}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="applications-count">
                                Showing {filteredApplications.length} of {campApplications.length} applications
                            </div>
                        </div>

                        {/* Applications List */}
                        {filteredApplications.length === 0 ? (
                            <div className="no-applications">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                    <circle cx="9" cy="7" r="4" />
                                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                </svg>
                                <p>No applications found</p>
                            </div>
                        ) : (
                            <div className="applications-table-container">
                                <table className="applications-table">
                                    <thead>
                                        <tr>
                                            <th>Cadet</th>
                                            <th>Reg. Number</th>
                                            <th>Wing</th>
                                            <th>Attendance</th>
                                            <th>Eligible</th>
                                            <th>Applied On</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredApplications.map((app) => (
                                            <tr key={app.id}>
                                                <td>
                                                    <div className="cadet-info">
                                                        <div className="cadet-avatar">
                                                            {app.user?.profileImage ? (
                                                                <img src={app.user.profileImage} alt="" />
                                                            ) : (
                                                                <span>
                                                                    {app.user?.firstName?.[0]}
                                                                    {app.user?.lastName?.[0]}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="cadet-name">
                                                            {app.user?.firstName} {app.user?.lastName}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>{app.user?.regimentalNumber}</td>
                                                <td>{app.user?.wing || '-'}</td>
                                                <td>
                                                    <span className={`attendance-badge ${(app.attendancePerc || 0) >= 75 ? 'good' : 'low'
                                                        }`}>
                                                        {app.attendancePerc?.toFixed(1) || 0}%
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className={`eligible-badge ${app.isEligible ? 'yes' : 'no'}`}>
                                                        {app.isEligible ? 'Yes' : 'No'}
                                                    </span>
                                                </td>
                                                <td>{formatDateTime(app.appliedAt)}</td>
                                                <td>
                                                    <span
                                                        className="status-badge"
                                                        style={{
                                                            backgroundColor: ApplicationStatusColors[app.status].bg,
                                                            color: ApplicationStatusColors[app.status].text,
                                                        }}
                                                    >
                                                        {ApplicationStatusDisplayNames[app.status]}
                                                    </span>
                                                </td>
                                                <td>
                                                    {app.status === ApplicationStatus.PENDING && (
                                                        <div className="action-buttons">
                                                            <button
                                                                className="action-btn approve"
                                                                onClick={() => openProcessModal(app, ApplicationStatus.APPROVED)}
                                                                title="Approve"
                                                            >
                                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                                                    <path d="M22 4L12 14.01l-3-3" />
                                                                </svg>
                                                            </button>
                                                            <button
                                                                className="action-btn reject"
                                                                onClick={() => openProcessModal(app, ApplicationStatus.REJECTED)}
                                                                title="Reject"
                                                            >
                                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                    <circle cx="12" cy="12" r="10" />
                                                                    <path d="M15 9l-6 6M9 9l6 6" />
                                                                </svg>
                                                            </button>
                                                            <button
                                                                className="action-btn waitlist"
                                                                onClick={() => openProcessModal(app, ApplicationStatus.WAITLISTED)}
                                                                title="Waitlist"
                                                            >
                                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                    <circle cx="12" cy="12" r="10" />
                                                                    <path d="M12 6v6l4 2" />
                                                                </svg>
                                                            </button>
                                                        </div>
                                                    )}
                                                    {app.status !== ApplicationStatus.PENDING && (
                                                        <span className="reviewed-info">
                                                            {app.reviewedAt && formatDateTime(app.reviewedAt)}
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* Statistics Tab */}
                {activeTab === 'stats' && isAdmin && campStats && (
                    <div className="stats-content">
                        <div className="stats-grid">
                            <div className="stat-card total">
                                <div className="stat-icon">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                        <circle cx="9" cy="7" r="4" />
                                        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                    </svg>
                                </div>
                                <div className="stat-info">
                                    <span className="stat-value">{campStats.totalApplications}</span>
                                    <span className="stat-label">Total Applications</span>
                                </div>
                            </div>

                            <div className="stat-card approved">
                                <div className="stat-icon">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                        <path d="M22 4L12 14.01l-3-3" />
                                    </svg>
                                </div>
                                <div className="stat-info">
                                    <span className="stat-value">{campStats.approvedCount}</span>
                                    <span className="stat-label">Approved</span>
                                </div>
                            </div>

                            <div className="stat-card pending">
                                <div className="stat-icon">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <circle cx="12" cy="12" r="10" />
                                        <path d="M12 6v6l4 2" />
                                    </svg>
                                </div>
                                <div className="stat-info">
                                    <span className="stat-value">{campStats.pendingCount}</span>
                                    <span className="stat-label">Pending</span>
                                </div>
                            </div>

                            <div className="stat-card rejected">
                                <div className="stat-icon">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <circle cx="12" cy="12" r="10" />
                                        <path d="M15 9l-6 6M9 9l6 6" />
                                    </svg>
                                </div>
                                <div className="stat-info">
                                    <span className="stat-value">{campStats.rejectedCount}</span>
                                    <span className="stat-label">Rejected</span>
                                </div>
                            </div>

                            <div className="stat-card waitlisted">
                                <div className="stat-icon">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                                    </svg>
                                </div>
                                <div className="stat-info">
                                    <span className="stat-value">{campStats.waitlistedCount}</span>
                                    <span className="stat-label">Waitlisted</span>
                                </div>
                            </div>

                            {campStats.slotsRemaining !== null && (
                                <div className="stat-card slots">
                                    <div className="stat-icon">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                            <line x1="16" y1="2" x2="16" y2="6" />
                                            <line x1="8" y1="2" x2="8" y2="6" />
                                            <line x1="3" y1="10" x2="21" y2="10" />
                                        </svg>
                                    </div>
                                    <div className="stat-info">
                                        <span className="stat-value">{campStats.slotsRemaining}</span>
                                        <span className="stat-label">Slots Remaining</span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Visual Progress */}
                        <div className="stats-progress-card">
                            <h3>Application Status Distribution</h3>
                            <div className="progress-bar-container">
                                <div
                                    className="progress-segment approved"
                                    style={{
                                        width: `${(campStats.approvedCount / campStats.totalApplications) * 100}%`
                                    }}
                                    title={`Approved: ${campStats.approvedCount}`}
                                />
                                <div
                                    className="progress-segment pending"
                                    style={{
                                        width: `${(campStats.pendingCount / campStats.totalApplications) * 100}%`
                                    }}
                                    title={`Pending: ${campStats.pendingCount}`}
                                />
                                <div
                                    className="progress-segment waitlisted"
                                    style={{
                                        width: `${(campStats.waitlistedCount / campStats.totalApplications) * 100}%`
                                    }}
                                    title={`Waitlisted: ${campStats.waitlistedCount}`}
                                />
                                <div
                                    className="progress-segment rejected"
                                    style={{
                                        width: `${(campStats.rejectedCount / campStats.totalApplications) * 100}%`
                                    }}
                                    title={`Rejected: ${campStats.rejectedCount}`}
                                />
                            </div>
                            <div className="progress-legend">
                                <div className="legend-item">
                                    <span className="legend-color approved"></span>
                                    <span>Approved</span>
                                </div>
                                <div className="legend-item">
                                    <span className="legend-color pending"></span>
                                    <span>Pending</span>
                                </div>
                                <div className="legend-item">
                                    <span className="legend-color waitlisted"></span>
                                    <span>Waitlisted</span>
                                </div>
                                <div className="legend-item">
                                    <span className="legend-color rejected"></span>
                                    <span>Rejected</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Process Application Modal */}
            {processModalOpen && selectedApplication && (
                <div className="modal-overlay" onClick={() => setProcessModalOpen(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Process Application</h2>
                            <button className="modal-close" onClick={() => setProcessModalOpen(false)}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M18 6L6 18M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="applicant-info">
                                <strong>Applicant:</strong> {selectedApplication.user?.firstName} {selectedApplication.user?.lastName}
                                <br />
                                <strong>Reg. Number:</strong> {selectedApplication.user?.regimentalNumber}
                                <br />
                                <strong>Attendance:</strong> {selectedApplication.attendancePerc?.toFixed(1) || 0}%
                                <br />
                                <strong>Eligible:</strong> {selectedApplication.isEligible ? 'Yes' : 'No'}
                            </div>

                            <div className="form-group">
                                <label>Decision</label>
                                <select
                                    value={processStatus}
                                    onChange={(e) => setProcessStatus(e.target.value as ApplicationStatus)}
                                >
                                    <option value={ApplicationStatus.APPROVED}>Approve</option>
                                    <option value={ApplicationStatus.REJECTED}>Reject</option>
                                    <option value={ApplicationStatus.WAITLISTED}>Waitlist</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Remarks (Optional)</label>
                                <textarea
                                    value={processRemarks}
                                    onChange={(e) => setProcessRemarks(e.target.value)}
                                    placeholder="Add any remarks..."
                                    rows={3}
                                />
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button
                                className="btn btn-secondary"
                                onClick={() => setProcessModalOpen(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className={`btn ${processStatus === ApplicationStatus.APPROVED ? 'btn-success' :
                                    processStatus === ApplicationStatus.REJECTED ? 'btn-danger' : 'btn-warning'
                                    }`}
                                onClick={handleProcessApplication}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? 'Processing...' : 'Confirm'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Cancel Camp Confirmation Modal */}
            {confirmCancelOpen && (
                <div className="modal-overlay" onClick={() => setConfirmCancelOpen(false)}>
                    <div className="modal-content confirm-modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header danger">
                            <h2>Cancel Camp</h2>
                        </div>
                        <div className="modal-body">
                            <p>
                                Are you sure you want to cancel <strong>{selectedCamp.name}</strong>?
                            </p>
                            <p className="warning-text">
                                This action cannot be undone. All applications will be affected.
                            </p>
                        </div>
                        <div className="modal-footer">
                            <button
                                className="btn btn-secondary"
                                onClick={() => setConfirmCancelOpen(false)}
                            >
                                Keep Camp
                            </button>
                            <button
                                className="btn btn-danger"
                                onClick={handleCancelCamp}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? 'Cancelling...' : 'Yes, Cancel Camp'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CampDetailsPage;
