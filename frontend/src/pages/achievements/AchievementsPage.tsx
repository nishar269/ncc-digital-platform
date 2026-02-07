import { useState, useEffect, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    fetchAchievements,
    fetchAchievementStats,
    createAchievement,
    deleteAchievement,
    setFilters,
    clearFilters,
    setPage,
} from '../../store/slices/achievementsSlice';
import {
    Achievement,
    AchievementType,
    AchievementTypeDisplayNames,
    AchievementTypeColors,
    CreateAchievementRequest,
    UserRole,
} from '../../types';
import './AchievementsPage.css';

// Icons
const TrophyIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
        <path d="M4 22h16" />
        <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
        <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
        <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
);

const MedalIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="17" r="5" />
        <path d="M12 12V4" />
        <path d="M8 8l4-4 4 4" />
    </svg>
);

const StarIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
);

const CalendarIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
);

const PlusIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
);

const EditIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
);

const TrashIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="3 6 5 6 21 6" />
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
);

const CloseIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
);

const ChevronLeftIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="15 18 9 12 15 6" />
    </svg>
);

const ChevronRightIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="9 18 15 12 9 6" />
    </svg>
);

const getTypeIcon = (type: AchievementType) => {
    switch (type) {
        case AchievementType.AWARD:
            return '🏆';
        case AchievementType.CERTIFICATE:
            return '📜';
        case AchievementType.COMPETITION:
            return '🥇';
        case AchievementType.LEADERSHIP:
            return '👑';
        case AchievementType.SPECIAL_MENTION:
            return '⭐';
        default:
            return '🎖️';
    }
};

export function AchievementsPage() {
    const dispatch = useAppDispatch();
    const { user } = useAppSelector((state) => state.auth);
    const {
        achievements,
        stats,
        loading,
        error,
        pagination,
        filters,
    } = useAppSelector((state) => state.achievements);

    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState<CreateAchievementRequest>({
        title: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
        type: AchievementType.AWARD,
    });

    const isAdminOrAno = user?.role === UserRole.ANO || user?.role === UserRole.SUPER_ADMIN;

    useEffect(() => {
        dispatch(fetchAchievements({}));
        dispatch(fetchAchievementStats(undefined));
    }, [dispatch]);

    useEffect(() => {
        dispatch(fetchAchievements({ page: pagination.page }));
    }, [dispatch, pagination.page, filters]);

    const handleFilterChange = (type: AchievementType | null) => {
        if (type === null) {
            dispatch(clearFilters());
        } else {
            dispatch(setFilters({ type }));
        }
    };

    const handlePageChange = (page: number) => {
        dispatch(setPage(page));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await dispatch(createAchievement(formData)).unwrap();
            setShowModal(false);
            setFormData({
                title: '',
                description: '',
                date: new Date().toISOString().split('T')[0],
                type: AchievementType.AWARD,
            });
            dispatch(fetchAchievementStats(undefined));
        } catch (err) {
            console.error('Failed to create achievement:', err);
        }
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this achievement?')) {
            try {
                await dispatch(deleteAchievement(id)).unwrap();
                dispatch(fetchAchievementStats(undefined));
            } catch (err) {
                console.error('Failed to delete achievement:', err);
            }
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

    const paginationButtons = useMemo(() => {
        const pages: (number | string)[] = [];
        const { page, totalPages } = pagination;

        if (totalPages <= 7) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
        } else {
            if (page <= 3) {
                pages.push(1, 2, 3, 4, '...', totalPages);
            } else if (page >= totalPages - 2) {
                pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
            } else {
                pages.push(1, '...', page - 1, page, page + 1, '...', totalPages);
            }
        }

        return pages;
    }, [pagination]);

    return (
        <div className="achievements-page">
            {/* Header */}
            <div className="achievements-header">
                <h1>🏆 Achievements & Awards</h1>
                <p>Celebrate success and recognize excellence in NCC activities</p>
            </div>

            {/* Stats */}
            {stats && (
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon gold">
                            <TrophyIcon />
                        </div>
                        <div className="stat-content">
                            <h3>{stats.total}</h3>
                            <p>Total Achievements</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon blue">
                            <MedalIcon />
                        </div>
                        <div className="stat-content">
                            <h3>{stats.byType?.[AchievementType.AWARD] || 0}</h3>
                            <p>Awards Won</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon green">
                            <StarIcon />
                        </div>
                        <div className="stat-content">
                            <h3>{stats.byType?.[AchievementType.COMPETITION] || 0}</h3>
                            <p>Competitions</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon purple">
                            <TrophyIcon />
                        </div>
                        <div className="stat-content">
                            <h3>{stats.byType?.[AchievementType.LEADERSHIP] || 0}</h3>
                            <p>Leadership Roles</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Controls */}
            <div className="achievements-controls">
                <div className="filter-group">
                    <button
                        className={`filter-btn ${!filters.type ? 'active' : ''}`}
                        onClick={() => handleFilterChange(null)}
                    >
                        All
                    </button>
                    {Object.values(AchievementType).map((type) => (
                        <button
                            key={type}
                            className={`filter-btn ${filters.type === type ? 'active' : ''}`}
                            onClick={() => handleFilterChange(type)}
                        >
                            {getTypeIcon(type)} {AchievementTypeDisplayNames[type]}
                        </button>
                    ))}
                </div>

                {isAdminOrAno && (
                    <button className="add-btn" onClick={() => setShowModal(true)}>
                        <PlusIcon />
                        Add Achievement
                    </button>
                )}
            </div>

            {/* Error State */}
            {error && (
                <div className="error-message" style={{ marginBottom: '1rem', padding: '1rem', background: 'hsl(var(--color-error) / 0.1)', borderRadius: '0.5rem', color: 'hsl(var(--color-error))' }}>
                    {error}
                </div>
            )}

            {/* Loading State */}
            {loading && (
                <div className="loading-grid">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className="skeleton-card">
                            <div className="skeleton-image" />
                            <div className="skeleton-content">
                                <div className="skeleton-badge" />
                                <div className="skeleton-title" />
                                <div className="skeleton-text" />
                                <div className="skeleton-text short" />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Achievements Grid */}
            {!loading && achievements.length > 0 && (
                <>
                    <div className="achievements-grid">
                        {achievements.map((achievement) => (
                            <AchievementCard
                                key={achievement.id}
                                achievement={achievement}
                                onDelete={handleDelete}
                                canEdit={isAdminOrAno}
                                formatDate={formatDate}
                                getInitials={getInitials}
                            />
                        ))}
                    </div>

                    {/* Pagination */}
                    {pagination.totalPages > 1 && (
                        <div className="pagination">
                            <button
                                className="page-btn"
                                onClick={() => handlePageChange(pagination.page - 1)}
                                disabled={pagination.page === 1}
                            >
                                <ChevronLeftIcon />
                            </button>

                            {paginationButtons.map((item, idx) => (
                                <button
                                    key={idx}
                                    className={`page-btn ${item === pagination.page ? 'active' : ''}`}
                                    onClick={() => typeof item === 'number' && handlePageChange(item)}
                                    disabled={typeof item !== 'number'}
                                >
                                    {item}
                                </button>
                            ))}

                            <button
                                className="page-btn"
                                onClick={() => handlePageChange(pagination.page + 1)}
                                disabled={pagination.page === pagination.totalPages}
                            >
                                <ChevronRightIcon />
                            </button>
                        </div>
                    )}
                </>
            )}

            {/* Empty State */}
            {!loading && achievements.length === 0 && (
                <div className="empty-state">
                    <div className="empty-icon">🏆</div>
                    <h3>No achievements found</h3>
                    <p>
                        {filters.type
                            ? `No ${AchievementTypeDisplayNames[filters.type]} achievements yet.`
                            : 'Start recognizing excellence by adding achievements.'}
                    </p>
                    {isAdminOrAno && (
                        <button className="add-btn" onClick={() => setShowModal(true)}>
                            <PlusIcon />
                            Add First Achievement
                        </button>
                    )}
                </div>
            )}

            {/* Add Achievement Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Add Achievement</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <CloseIcon />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label>Title *</label>
                                    <input
                                        type="text"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        placeholder="Enter achievement title"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Type *</label>
                                    <select
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value as AchievementType })}
                                        required
                                    >
                                        {Object.values(AchievementType).map((type) => (
                                            <option key={type} value={type}>
                                                {getTypeIcon(type)} {AchievementTypeDisplayNames[type]}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Date *</label>
                                    <input
                                        type="date"
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Description</label>
                                    <textarea
                                        value={formData.description || ''}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        placeholder="Describe the achievement..."
                                    />
                                </div>
                            </div>

                            <div className="modal-footer">
                                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn-submit" disabled={loading}>
                                    {loading ? 'Adding...' : 'Add Achievement'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

// Achievement Card Component
interface AchievementCardProps {
    achievement: Achievement;
    onDelete: (id: string) => void;
    canEdit: boolean;
    formatDate: (date: string) => string;
    getInitials: (firstName?: string, lastName?: string) => string;
}

function AchievementCard({ achievement, onDelete, canEdit, formatDate, getInitials }: AchievementCardProps) {
    const colors = AchievementTypeColors[achievement.type];

    return (
        <div className="achievement-card">
            {achievement.imagePath ? (
                <img
                    src={achievement.imagePath}
                    alt={achievement.title}
                    className="achievement-image"
                />
            ) : (
                <div className="achievement-image-placeholder">
                    {getTypeIcon(achievement.type)}
                </div>
            )}

            {canEdit && (
                <div className="achievement-actions">
                    <button className="action-btn" title="Edit">
                        <EditIcon />
                    </button>
                    <button
                        className="action-btn delete"
                        title="Delete"
                        onClick={() => onDelete(achievement.id)}
                    >
                        <TrashIcon />
                    </button>
                </div>
            )}

            <div className="achievement-content">
                <span
                    className="achievement-type-badge"
                    style={{ background: colors.bg, color: colors.text }}
                >
                    {getTypeIcon(achievement.type)} {AchievementTypeDisplayNames[achievement.type]}
                </span>

                <h3 className="achievement-title">{achievement.title}</h3>

                {achievement.description && (
                    <p className="achievement-description">{achievement.description}</p>
                )}

                <div className="achievement-meta">
                    <span className="achievement-date">
                        <CalendarIcon />
                        {formatDate(achievement.date)}
                    </span>

                    {achievement.user && (
                        <div className="achievement-user">
                            <div className="achievement-user-avatar">
                                {getInitials(achievement.user.firstName, achievement.user.lastName)}
                            </div>
                            <span className="achievement-user-name">
                                {achievement.user.firstName} {achievement.user.lastName}
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default AchievementsPage;
