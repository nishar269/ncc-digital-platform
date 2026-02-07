import React, { useEffect, useState } from 'react';
import { useAppSelector } from '../../store/hooks';
import { requestsService } from '../../services';
import {
    Request,
    RequestType,
    RequestStatus,
    RequestTypeDisplayNames,
    RequestStatusDisplayNames,
    RequestStatusColors,
    CreateRequestData,
} from '../../types';
import './RequestsPage.css';

const RequestsPage: React.FC = () => {
    const { user } = useAppSelector((state) => state.auth);
    const [activeTab, setActiveTab] = useState<'my' | 'all'>('my');
    const [requests, setRequests] = useState<Request[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [statusFilter, setStatusFilter] = useState<RequestStatus | ''>('');
    const [typeFilter, setTypeFilter] = useState<RequestType | ''>('');

    // Modals
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
    const [showProcessModal, setShowProcessModal] = useState(false);

    // Form state
    const [newRequest, setNewRequest] = useState<CreateRequestData>({
        type: RequestType.LEAVE,
        title: '',
        description: '',
        data: {},
    });
    const [processRemarks, setProcessRemarks] = useState('');

    const isAdmin = user?.role === 'ANO' || user?.role === 'SUPER_ADMIN';

    useEffect(() => {
        fetchRequests();
    }, [activeTab, currentPage, statusFilter, typeFilter]);

    const fetchRequests = async () => {
        try {
            setIsLoading(true);
            setError(null);

            const params: any = {
                page: currentPage,
                limit: 10,
            };
            if (statusFilter) params.status = statusFilter;
            if (typeFilter) params.type = typeFilter;

            const response = activeTab === 'my' && !isAdmin
                ? await requestsService.getMyRequests(params)
                : isAdmin && activeTab === 'all'
                    ? await requestsService.getAllRequests(params)
                    : await requestsService.getMyRequests(params);

            setRequests(response.data);
            setTotalPages(response.meta.totalPages);
        } catch (err: any) {
            setError(err.message || 'Failed to load requests');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateRequest = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await requestsService.createRequest(newRequest);
            setShowCreateModal(false);
            setNewRequest({ type: RequestType.LEAVE, title: '', description: '', data: {} });
            fetchRequests();
        } catch (err: any) {
            setError(err.message || 'Failed to create request');
        }
    };

    const handleCancelRequest = async (id: string) => {
        if (!confirm('Are you sure you want to cancel this request?')) return;
        try {
            await requestsService.cancelRequest(id);
            fetchRequests();
        } catch (err: any) {
            setError(err.message || 'Failed to cancel request');
        }
    };

    const handleProcessRequest = async (status: RequestStatus) => {
        if (!selectedRequest) return;
        try {
            await requestsService.processRequest(selectedRequest.id, {
                status,
                reviewRemarks: processRemarks,
            });
            setShowProcessModal(false);
            setSelectedRequest(null);
            setProcessRemarks('');
            fetchRequests();
        } catch (err: any) {
            setError(err.message || 'Failed to process request');
        }
    };

    const formatDate = (dateString: string): string => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const getTypeIcon = (type: RequestType) => {
        switch (type) {
            case RequestType.LEAVE:
                return '🏠';
            case RequestType.ATTENDANCE_CORRECTION:
                return '📝';
            case RequestType.DOCUMENT_VERIFICATION:
                return '📄';
            default:
                return '📋';
        }
    };

    return (
        <div className="requests-page">
            {/* Header */}
            <div className="page-header">
                <div className="header-content">
                    <h1>Requests</h1>
                    <p>Manage your leave, attendance, and other requests</p>
                </div>
                <button className="btn-create" onClick={() => setShowCreateModal(true)}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    New Request
                </button>
            </div>

            {/* Tabs */}
            {isAdmin && (
                <div className="tabs">
                    <button
                        className={`tab ${activeTab === 'my' ? 'active' : ''}`}
                        onClick={() => { setActiveTab('my'); setCurrentPage(1); }}
                    >
                        My Requests
                    </button>
                    <button
                        className={`tab ${activeTab === 'all' ? 'active' : ''}`}
                        onClick={() => { setActiveTab('all'); setCurrentPage(1); }}
                    >
                        All Requests
                    </button>
                </div>
            )}

            {/* Filters */}
            <div className="filters">
                <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value as RequestType)}
                >
                    <option value="">All Types</option>
                    {Object.entries(RequestTypeDisplayNames).map(([key, label]) => (
                        <option key={key} value={key}>{label}</option>
                    ))}
                </select>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as RequestStatus)}
                >
                    <option value="">All Statuses</option>
                    {Object.entries(RequestStatusDisplayNames).map(([key, label]) => (
                        <option key={key} value={key}>{label}</option>
                    ))}
                </select>
            </div>

            {/* Requests List */}
            {isLoading ? (
                <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Loading requests...</p>
                </div>
            ) : error ? (
                <div className="error-state">
                    <p>{error}</p>
                    <button onClick={fetchRequests}>Retry</button>
                </div>
            ) : requests.length === 0 ? (
                <div className="empty-state">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <line x1="12" y1="18" x2="12" y2="12" />
                        <line x1="9" y1="15" x2="15" y2="15" />
                    </svg>
                    <h3>No Requests</h3>
                    <p>Create your first request to get started</p>
                </div>
            ) : (
                <div className="requests-list">
                    {requests.map((request) => (
                        <div key={request.id} className="request-card">
                            <div className="request-type-icon">{getTypeIcon(request.type)}</div>

                            <div className="request-content">
                                <div className="request-header">
                                    <span className="request-type-badge">
                                        {RequestTypeDisplayNames[request.type]}
                                    </span>
                                    <span
                                        className="status-badge"
                                        style={{
                                            background: RequestStatusColors[request.status].bg,
                                            color: RequestStatusColors[request.status].text,
                                        }}
                                    >
                                        {RequestStatusDisplayNames[request.status]}
                                    </span>
                                </div>

                                <h3 className="request-title">{request.title}</h3>
                                <p className="request-description">{request.description}</p>

                                {activeTab === 'all' && request.user && (
                                    <div className="request-user">
                                        <span>By: {request.user.firstName} {request.user.lastName}</span>
                                        {request.user.regimentalNumber && (
                                            <span>({request.user.regimentalNumber})</span>
                                        )}
                                    </div>
                                )}

                                <div className="request-meta">
                                    <span>{formatDate(request.createdAt)}</span>
                                    {request.reviewer && (
                                        <span>
                                            Reviewed by: {request.reviewer.firstName} {request.reviewer.lastName}
                                        </span>
                                    )}
                                </div>

                                {request.reviewRemarks && (
                                    <div className="review-remarks">
                                        <strong>Remarks:</strong> {request.reviewRemarks}
                                    </div>
                                )}
                            </div>

                            <div className="request-actions">
                                {request.status === RequestStatus.PENDING && (
                                    <>
                                        {request.userId === user?.id && (
                                            <button
                                                className="btn-cancel"
                                                onClick={() => handleCancelRequest(request.id)}
                                            >
                                                Cancel
                                            </button>
                                        )}
                                        {isAdmin && activeTab === 'all' && (
                                            <button
                                                className="btn-process"
                                                onClick={() => {
                                                    setSelectedRequest(request);
                                                    setShowProcessModal(true);
                                                }}
                                            >
                                                Process
                                            </button>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="pagination">
                    <button
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage((p) => p - 1)}
                    >
                        Previous
                    </button>
                    <span>Page {currentPage} of {totalPages}</span>
                    <button
                        disabled={currentPage >= totalPages}
                        onClick={() => setCurrentPage((p) => p + 1)}
                    >
                        Next
                    </button>
                </div>
            )}

            {/* Create Request Modal */}
            {showCreateModal && (
                <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>New Request</h2>
                            <button className="modal-close" onClick={() => setShowCreateModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleCreateRequest}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label>Request Type</label>
                                    <select
                                        value={newRequest.type}
                                        onChange={(e) => setNewRequest({ ...newRequest, type: e.target.value as RequestType })}
                                    >
                                        {Object.entries(RequestTypeDisplayNames).map(([key, label]) => (
                                            <option key={key} value={key}>{label}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Title</label>
                                    <input
                                        type="text"
                                        value={newRequest.title}
                                        onChange={(e) => setNewRequest({ ...newRequest, title: e.target.value })}
                                        placeholder="Brief title for your request"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Description</label>
                                    <textarea
                                        value={newRequest.description}
                                        onChange={(e) => setNewRequest({ ...newRequest, description: e.target.value })}
                                        placeholder="Provide details about your request"
                                        rows={4}
                                        required
                                    />
                                </div>

                                {newRequest.type === RequestType.LEAVE && (
                                    <>
                                        <div className="form-group">
                                            <label>Start Date</label>
                                            <input
                                                type="date"
                                                value={newRequest.data?.startDate || ''}
                                                onChange={(e) => setNewRequest({
                                                    ...newRequest,
                                                    data: { ...newRequest.data, startDate: e.target.value }
                                                })}
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>End Date</label>
                                            <input
                                                type="date"
                                                value={newRequest.data?.endDate || ''}
                                                onChange={(e) => setNewRequest({
                                                    ...newRequest,
                                                    data: { ...newRequest.data, endDate: e.target.value }
                                                })}
                                                required
                                            />
                                        </div>
                                    </>
                                )}

                                {newRequest.type === RequestType.ATTENDANCE_CORRECTION && (
                                    <>
                                        <div className="form-group">
                                            <label>Attendance Date</label>
                                            <input
                                                type="date"
                                                value={newRequest.data?.attendanceDate || ''}
                                                onChange={(e) => setNewRequest({
                                                    ...newRequest,
                                                    data: { ...newRequest.data, attendanceDate: e.target.value }
                                                })}
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Requested Status</label>
                                            <select
                                                value={newRequest.data?.requestedStatus || ''}
                                                onChange={(e) => setNewRequest({
                                                    ...newRequest,
                                                    data: { ...newRequest.data, requestedStatus: e.target.value }
                                                })}
                                                required
                                            >
                                                <option value="">Select status</option>
                                                <option value="PRESENT">Present</option>
                                                <option value="LATE">Late</option>
                                                <option value="EXCUSED">Excused</option>
                                            </select>
                                        </div>
                                    </>
                                )}
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn-secondary" onClick={() => setShowCreateModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary">
                                    Submit Request
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Process Request Modal */}
            {showProcessModal && selectedRequest && (
                <div className="modal-overlay" onClick={() => setShowProcessModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Process Request</h2>
                            <button className="modal-close" onClick={() => setShowProcessModal(false)}>×</button>
                        </div>
                        <div className="modal-body">
                            <div className="request-summary">
                                <h3>{selectedRequest.title}</h3>
                                <p>{selectedRequest.description}</p>
                                {selectedRequest.user && (
                                    <p className="request-user-info">
                                        From: {selectedRequest.user.firstName} {selectedRequest.user.lastName}
                                    </p>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Remarks (Optional)</label>
                                <textarea
                                    value={processRemarks}
                                    onChange={(e) => setProcessRemarks(e.target.value)}
                                    placeholder="Add remarks for the requester"
                                    rows={3}
                                />
                            </div>
                        </div>
                        <div className="modal-footer process-actions">
                            <button
                                className="btn-reject"
                                onClick={() => handleProcessRequest(RequestStatus.REJECTED)}
                            >
                                Reject
                            </button>
                            <button
                                className="btn-approve"
                                onClick={() => handleProcessRequest(RequestStatus.APPROVED)}
                            >
                                Approve
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RequestsPage;
