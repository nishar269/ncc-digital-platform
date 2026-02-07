import React, { useEffect, useState } from 'react';
import { useAppSelector } from '../../store/hooks';
import { adminService, AdminUser, DashboardStats } from '../../services/admin.service';
import { UserRole } from '../../types';
import './CadetsPage.css';

const CadetsPage: React.FC = () => {
    const { user } = useAppSelector((state) => state.auth);
    const [users, setUsers] = useState<AdminUser[]>([]);
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState<UserRole | ''>('');
    const [wingFilter, setWingFilter] = useState<string>('');
    const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

    const isAdmin = user?.role === 'ANO' || user?.role === 'SUPER_ADMIN';

    useEffect(() => {
        if (isAdmin) {
            fetchUsers();
            fetchStats();
        }
    }, [currentPage, search, roleFilter, wingFilter]);

    const fetchUsers = async () => {
        try {
            setIsLoading(true);
            const response = await adminService.getUsers({
                page: currentPage,
                limit: 15,
                search: search || undefined,
                role: roleFilter || undefined,
                wing: wingFilter || undefined,
            });
            setUsers(response.data);
            setTotalPages(response.meta.totalPages);
        } catch (err: any) {
            setError(err.message || 'Failed to load users');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const data = await adminService.getDashboardStats();
            setStats(data);
        } catch (err) {
            console.error('Failed to load stats', err);
        }
    };

    const handleStatusChange = async (userId: string, isActive: boolean) => {
        if (!confirm(`Are you sure you want to ${isActive ? 'activate' : 'deactivate'} this user?`)) return;
        try {
            await adminService.updateUserStatus(userId, isActive);
            fetchUsers();
        } catch (err: any) {
            setError(err.message || 'Failed to update user status');
        }
    };

    const getRoleBadgeClass = (role: UserRole): string => {
        switch (role) {
            case 'SUPER_ADMIN': return 'role-admin';
            case 'ANO': return 'role-ano';
            case 'SENIOR_CADET': return 'role-senior';
            default: return 'role-cadet';
        }
    };

    const getRoleDisplayName = (role: UserRole): string => {
        const names: Record<string, string> = {
            SUPER_ADMIN: 'Admin',
            ANO: 'ANO',
            SENIOR_CADET: 'Senior Cadet',
            JUNIOR_CADET: 'Junior Cadet',
        };
        return names[role] || role;
    };

    const getWingColor = (wing?: string): string => {
        switch (wing) {
            case 'ARMY': return '#4f46e5';
            case 'NAVY': return '#0891b2';
            case 'AIR': return '#0ea5e9';
            default: return '#6b7280';
        }
    };

    if (!isAdmin) {
        return (
            <div className="cadets-page">
                <div className="unauthorized-message">
                    <h2>Access Denied</h2>
                    <p>You don't have permission to view this page.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="cadets-page">
            {/* Header */}
            <div className="page-header">
                <div className="header-content">
                    <h1>Cadets Management</h1>
                    <p>View and manage all cadets in your unit</p>
                </div>
            </div>

            {/* Stats Cards */}
            {stats && (
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon">👥</div>
                        <div className="stat-content">
                            <span className="stat-value">{stats.totalCadets}</span>
                            <span className="stat-label">Total Cadets</span>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">✅</div>
                        <div className="stat-content">
                            <span className="stat-value">{stats.activeUsers}</span>
                            <span className="stat-label">Active</span>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">📋</div>
                        <div className="stat-content">
                            <span className="stat-value">{stats.pendingRequests}</span>
                            <span className="stat-label">Pending Requests</span>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">🏕️</div>
                        <div className="stat-content">
                            <span className="stat-value">{stats.upcomingCamps}</span>
                            <span className="stat-label">Upcoming Camps</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="filters-bar">
                <div className="search-box">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <input
                        type="text"
                        placeholder="Search by name or reg. number..."
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                    />
                </div>
                <select
                    value={roleFilter}
                    onChange={(e) => { setRoleFilter(e.target.value as UserRole); setCurrentPage(1); }}
                >
                    <option value="">All Roles</option>
                    <option value="JUNIOR_CADET">Junior Cadet</option>
                    <option value="SENIOR_CADET">Senior Cadet</option>
                    <option value="ANO">ANO</option>
                </select>
                <select
                    value={wingFilter}
                    onChange={(e) => { setWingFilter(e.target.value); setCurrentPage(1); }}
                >
                    <option value="">All Wings</option>
                    <option value="ARMY">Army</option>
                    <option value="NAVY">Navy</option>
                    <option value="AIR">Air</option>
                </select>
            </div>

            {/* Users Table */}
            {isLoading ? (
                <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Loading cadets...</p>
                </div>
            ) : error ? (
                <div className="error-state">
                    <p>{error}</p>
                    <button onClick={fetchUsers}>Retry</button>
                </div>
            ) : users.length === 0 ? (
                <div className="empty-state">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                    <h3>No Cadets Found</h3>
                    <p>Try adjusting your search or filters</p>
                </div>
            ) : (
                <div className="users-table-wrapper">
                    <table className="users-table">
                        <thead>
                            <tr>
                                <th>Cadet</th>
                                <th>Reg. Number</th>
                                <th>Role</th>
                                <th>Wing</th>
                                <th>Unit</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((u) => (
                                <tr key={u.id} className={u.archivedAt ? 'inactive' : ''}>
                                    <td>
                                        <div className="user-info">
                                            <div className="user-avatar">
                                                {u.profileImage ? (
                                                    <img src={u.profileImage} alt="" />
                                                ) : (
                                                    <span>{u.firstName[0]}{u.lastName[0]}</span>
                                                )}
                                            </div>
                                            <div className="user-details">
                                                <span className="user-name">{u.firstName} {u.lastName}</span>
                                                <span className="user-email">{u.email}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="reg-number">{u.regimentalNumber}</td>
                                    <td>
                                        <span className={`role-badge ${getRoleBadgeClass(u.role)}`}>
                                            {getRoleDisplayName(u.role)}
                                        </span>
                                    </td>
                                    <td>
                                        {u.wing && (
                                            <span
                                                className="wing-badge"
                                                style={{
                                                    background: `${getWingColor(u.wing)}20`,
                                                    color: getWingColor(u.wing)
                                                }}
                                            >
                                                {u.wing}
                                            </span>
                                        )}
                                    </td>
                                    <td className="unit-cell">{u.unit?.code || '-'}</td>
                                    <td>
                                        <span className={`status-badge ${u.archivedAt ? 'inactive' : 'active'}`}>
                                            {u.archivedAt ? 'Inactive' : 'Active'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="action-buttons">
                                            <button
                                                className="btn-view"
                                                onClick={() => setSelectedUser(u)}
                                                title="View Details"
                                            >
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                                    <circle cx="12" cy="12" r="3" />
                                                </svg>
                                            </button>
                                            {u.id !== user?.id && (
                                                <button
                                                    className={`btn-status ${u.archivedAt ? 'activate' : 'deactivate'}`}
                                                    onClick={() => handleStatusChange(u.id, !!u.archivedAt)}
                                                    title={u.archivedAt ? 'Activate User' : 'Deactivate User'}
                                                >
                                                    {u.archivedAt ? '✓' : '✕'}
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

            {/* User Detail Modal */}
            {selectedUser && (
                <div className="modal-overlay" onClick={() => setSelectedUser(null)}>
                    <div className="modal user-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Cadet Details</h2>
                            <button className="modal-close" onClick={() => setSelectedUser(null)}>×</button>
                        </div>
                        <div className="modal-body">
                            <div className="user-detail-card">
                                <div className="user-avatar-large">
                                    {selectedUser.profileImage ? (
                                        <img src={selectedUser.profileImage} alt="" />
                                    ) : (
                                        <span>{selectedUser.firstName[0]}{selectedUser.lastName[0]}</span>
                                    )}
                                </div>
                                <h3>{selectedUser.firstName} {selectedUser.lastName}</h3>
                                <p className="reg-num">{selectedUser.regimentalNumber}</p>
                                <span className={`role-badge ${getRoleBadgeClass(selectedUser.role)}`}>
                                    {getRoleDisplayName(selectedUser.role)}
                                </span>
                            </div>

                            <div className="detail-grid">
                                <div className="detail-item">
                                    <label>Email</label>
                                    <span>{selectedUser.email}</span>
                                </div>
                                <div className="detail-item">
                                    <label>Wing</label>
                                    <span>{selectedUser.wing || 'Not assigned'}</span>
                                </div>
                                <div className="detail-item">
                                    <label>Rank</label>
                                    <span>{selectedUser.rank || 'N/A'}</span>
                                </div>
                                <div className="detail-item">
                                    <label>Unit</label>
                                    <span>{selectedUser.unit?.name || 'Not assigned'}</span>
                                </div>
                                <div className="detail-item">
                                    <label>College</label>
                                    <span>{selectedUser.college?.name || 'Not assigned'}</span>
                                </div>
                                <div className="detail-item">
                                    <label>Enrollment Year</label>
                                    <span>{selectedUser.enrollmentYear || 'N/A'}</span>
                                </div>
                                <div className="detail-item">
                                    <label>Status</label>
                                    <span className={`status-badge ${selectedUser.archivedAt ? 'inactive' : 'active'}`}>
                                        {selectedUser.archivedAt ? 'Inactive' : 'Active'}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <label>Joined</label>
                                    <span>{new Date(selectedUser.createdAt).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CadetsPage;
