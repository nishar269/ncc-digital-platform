import { useState, useEffect } from 'react';
import { disciplinaryService } from '../../services';
import {
    DisciplinaryRecord,
    DisciplinaryStatus,
    DisciplinaryStatusDisplayNames,
    DisciplinaryStats,
    CreateDisciplinaryRecordRequest,
    UserRole,
} from '../../types';
import { useAppSelector } from '../../store/hooks';
import './DisciplinaryPage.css';

// Icons
const PlusIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
);

const CheckIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="20 6 9 17 4 12" />
    </svg>
);

const TrashIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="3 6 5 6 21 6" />
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
);

const EyeIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
    </svg>
);

const CloseIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
);

const AlertIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
);

const ClockIcon = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
    </svg>
);

export function DisciplinaryPage() {
    const { user } = useAppSelector((state) => state.auth);
    const [records, setRecords] = useState<DisciplinaryRecord[]>([]);
    const [stats, setStats] = useState<DisciplinaryStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'pending' | 'resolved'>('all');
    const [showAddModal, setShowAddModal] = useState(false);
    const [showResolveModal, setShowResolveModal] = useState<DisciplinaryRecord | null>(null);

    const isAdminOrAno = user?.role === UserRole.ANO || user?.role === UserRole.SUPER_ADMIN;

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [recordsResponse, statsResponse] = await Promise.all([
                disciplinaryService.getRecords({ limit: 50 }),
                disciplinaryService.getStats(),
            ]);
            setRecords(recordsResponse.data);
            setStats(statsResponse);
        } catch (error) {
            console.error('Failed to load disciplinary records:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredRecords = records.filter(record => {
        if (filter === 'all') return true;
        if (filter === 'pending') return record.status === DisciplinaryStatus.PENDING;
        if (filter === 'resolved') return record.status === DisciplinaryStatus.RESOLVED;
        return true;
    });

    const handleResolve = async (id: string, resolution: string) => {
        try {
            const updated = await disciplinaryService.resolveRecord(id, resolution);
            setRecords(prev => prev.map(r => r.id === id ? updated : r));
            setShowResolveModal(null);
            loadData(); // Reload stats
        } catch (error) {
            console.error('Failed to resolve record:', error);
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this record?')) return;

        try {
            await disciplinaryService.deleteRecord(id);
            setRecords(prev => prev.filter(r => r.id !== id));
            loadData(); // Reload stats
        } catch (error) {
            console.error('Failed to delete record:', error);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    const getInitials = (firstName?: string, lastName?: string) => {
        return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase() || 'U';
    };

    // Access check
    if (!isAdminOrAno) {
        return (
            <div className="disciplinary-page">
                <div className="empty-records">
                    <div className="empty-icon">🔒</div>
                    <h3>Access Restricted</h3>
                    <p>Disciplinary records are only accessible to ANO and Admin users.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="disciplinary-page">
            {/* Header */}
            <div className="disciplinary-header">
                <h1>
                    <AlertIcon /> Disciplinary Records
                </h1>
                <p>Manage and track disciplinary actions for cadets</p>
            </div>

            {/* Restricted Banner */}
            <div className="restricted-banner">
                <span className="restricted-icon">🔐</span>
                <div className="restricted-content">
                    <h4>Confidential Information</h4>
                    <p>These records are restricted to authorized personnel only. Handle with discretion.</p>
                </div>
            </div>

            {/* Stats */}
            {stats && (
                <div className="disciplinary-stats">
                    <div className="stat-box">
                        <div className="stat-number default">{stats.total}</div>
                        <div className="stat-label">Total Records</div>
                    </div>
                    <div className="stat-box warning">
                        <div className="stat-number warning">{stats.pending}</div>
                        <div className="stat-label">Pending Actions</div>
                    </div>
                    <div className="stat-box success">
                        <div className="stat-number success">{stats.resolved}</div>
                        <div className="stat-label">Resolved</div>
                    </div>
                </div>
            )}

            {/* Controls */}
            <div className="disciplinary-controls">
                <div className="filter-tabs">
                    <button
                        className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
                        onClick={() => setFilter('all')}
                    >
                        All Records
                    </button>
                    <button
                        className={`filter-tab pending ${filter === 'pending' ? 'active' : ''}`}
                        onClick={() => setFilter('pending')}
                    >
                        <ClockIcon /> Pending
                    </button>
                    <button
                        className={`filter-tab resolved ${filter === 'resolved' ? 'active' : ''}`}
                        onClick={() => setFilter('resolved')}
                    >
                        <CheckIcon /> Resolved
                    </button>
                </div>

                <button className="add-record-btn" onClick={() => setShowAddModal(true)}>
                    <PlusIcon />
                    Add Record
                </button>
            </div>

            {/* Loading */}
            {loading && (
                <div className="records-table-container loading-skeleton">
                    {[1, 2, 3, 4, 5].map(i => (
                        <div key={i} className="skeleton-row">
                            <div className="skeleton-avatar" />
                            <div className="skeleton-text name" />
                            <div className="skeleton-text incident" />
                            <div className="skeleton-text status" />
                            <div className="skeleton-text date" />
                        </div>
                    ))}
                </div>
            )}

            {/* Records Table */}
            {!loading && filteredRecords.length > 0 && (
                <div className="records-table-container">
                    <table className="records-table">
                        <thead>
                            <tr>
                                <th>Cadet</th>
                                <th>Incident</th>
                                <th>Status</th>
                                <th>Date</th>
                                <th>Action Taken</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredRecords.map(record => (
                                <tr key={record.id}>
                                    <td>
                                        <div className="cadet-cell">
                                            <div className="cadet-avatar">
                                                {getInitials(record.user?.firstName, record.user?.lastName)}
                                            </div>
                                            <div className="cadet-info">
                                                <h4>
                                                    {record.user?.firstName} {record.user?.lastName}
                                                </h4>
                                                <p>{record.user?.regimentalNumber}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="incident-text">{record.incident}</div>
                                    </td>
                                    <td>
                                        <span className={`status-badge ${record.status.toLowerCase()}`}>
                                            {record.status === DisciplinaryStatus.PENDING ? <ClockIcon /> : <CheckIcon />}
                                            {DisciplinaryStatusDisplayNames[record.status]}
                                        </span>
                                    </td>
                                    <td>
                                        <span className="date-cell">{formatDate(record.date)}</span>
                                    </td>
                                    <td>
                                        <span className="incident-text">
                                            {record.actionTaken || '-'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="record-actions">
                                            {record.status === DisciplinaryStatus.PENDING && (
                                                <button
                                                    className="action-btn resolve"
                                                    onClick={() => setShowResolveModal(record)}
                                                    title="Resolve"
                                                >
                                                    <CheckIcon />
                                                </button>
                                            )}
                                            <button
                                                className="action-btn"
                                                title="View Details"
                                            >
                                                <EyeIcon />
                                            </button>
                                            {user?.role === UserRole.SUPER_ADMIN && (
                                                <button
                                                    className="action-btn delete"
                                                    onClick={() => handleDelete(record.id)}
                                                    title="Delete"
                                                >
                                                    <TrashIcon />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Empty State */}
            {!loading && filteredRecords.length === 0 && (
                <div className="empty-records">
                    <div className="empty-icon">📋</div>
                    <h3>No {filter !== 'all' ? filter : ''} records found</h3>
                    <p>
                        {filter === 'all'
                            ? 'No disciplinary records have been created yet.'
                            : `No ${filter} records at the moment.`}
                    </p>
                </div>
            )}

            {/* Add Record Modal */}
            {showAddModal && (
                <AddRecordModal
                    onClose={() => setShowAddModal(false)}
                    onSuccess={() => {
                        setShowAddModal(false);
                        loadData();
                    }}
                />
            )}

            {/* Resolve Modal */}
            {showResolveModal && (
                <ResolveModal
                    record={showResolveModal}
                    onClose={() => setShowResolveModal(null)}
                    onResolve={handleResolve}
                />
            )}
        </div>
    );
}

// Add Record Modal
interface AddRecordModalProps {
    onClose: () => void;
    onSuccess: () => void;
}

function AddRecordModal({ onClose, onSuccess }: AddRecordModalProps) {
    const [formData, setFormData] = useState<CreateDisciplinaryRecordRequest>({
        userId: '',
        incident: '',
        date: new Date().toISOString().split('T')[0],
        actionTaken: '',
        status: DisciplinaryStatus.PENDING,
        remarks: '',
    });
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            await disciplinaryService.createRecord(formData);
            onSuccess();
        } catch (error) {
            console.error('Failed to create record:', error);
            alert('Failed to create record. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="record-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Add Disciplinary Record</h2>
                    <button className="modal-close" onClick={onClose}>
                        <CloseIcon />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        <div className="form-group">
                            <label>Cadet ID (User ID) *</label>
                            <input
                                type="text"
                                value={formData.userId}
                                onChange={e => setFormData({ ...formData, userId: e.target.value })}
                                placeholder="Enter cadet's user ID"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Incident Date *</label>
                            <input
                                type="date"
                                value={formData.date}
                                onChange={e => setFormData({ ...formData, date: e.target.value })}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Incident Description *</label>
                            <textarea
                                value={formData.incident}
                                onChange={e => setFormData({ ...formData, incident: e.target.value })}
                                placeholder="Describe the incident in detail..."
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Action Taken</label>
                            <input
                                type="text"
                                value={formData.actionTaken || ''}
                                onChange={e => setFormData({ ...formData, actionTaken: e.target.value })}
                                placeholder="e.g., Warning issued, Parade extra duty"
                            />
                        </div>

                        <div className="form-group">
                            <label>Status</label>
                            <select
                                value={formData.status}
                                onChange={e => setFormData({ ...formData, status: e.target.value as DisciplinaryStatus })}
                            >
                                <option value={DisciplinaryStatus.PENDING}>Pending</option>
                                <option value={DisciplinaryStatus.RESOLVED}>Resolved</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Additional Remarks</label>
                            <textarea
                                value={formData.remarks || ''}
                                onChange={e => setFormData({ ...formData, remarks: e.target.value })}
                                placeholder="Any additional notes..."
                                rows={2}
                            />
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn-cancel" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-submit" disabled={submitting}>
                            {submitting ? 'Creating...' : 'Create Record'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// Resolve Modal
interface ResolveModalProps {
    record: DisciplinaryRecord;
    onClose: () => void;
    onResolve: (id: string, resolution: string) => void;
}

function ResolveModal({ record, onClose, onResolve }: ResolveModalProps) {
    const [resolution, setResolution] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!resolution.trim()) {
            alert('Please enter a resolution');
            return;
        }
        setSubmitting(true);
        await onResolve(record.id, resolution);
        setSubmitting(false);
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="record-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Resolve Disciplinary Record</h2>
                    <button className="modal-close" onClick={onClose}>
                        <CloseIcon />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        <div className="resolve-info">
                            <h4>Incident</h4>
                            <p>{record.incident}</p>
                        </div>

                        <div className="form-group">
                            <label>Resolution *</label>
                            <textarea
                                value={resolution}
                                onChange={e => setResolution(e.target.value)}
                                placeholder="Describe how this matter was resolved..."
                                required
                            />
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn-cancel" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-submit" disabled={submitting}>
                            {submitting ? 'Resolving...' : 'Mark as Resolved'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default DisciplinaryPage;
