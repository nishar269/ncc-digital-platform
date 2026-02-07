import React, { useEffect, useState } from 'react';
import { useAppSelector } from '../../store/hooks';
import { announcementsService } from '../../services';
import {
    Announcement,
    NotificationPriority,
    NotificationPriorityDisplayNames,
    NotificationPriorityColors,
} from '../../types';
import './AnnouncementsPage.css';

const AnnouncementsPage: React.FC = () => {
    const { user } = useAppSelector((state) => state.auth);
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const isAdmin = user?.role === 'ANO' || user?.role === 'SUPER_ADMIN';

    useEffect(() => {
        fetchAnnouncements();
    }, [currentPage]);

    const fetchAnnouncements = async () => {
        try {
            setIsLoading(true);
            const response = await announcementsService.getAnnouncements({
                page: currentPage,
                limit: 10,
            });
            setAnnouncements(response.data);
            setTotalPages(response.meta.totalPages);
        } catch (err: any) {
            setError(err.message || 'Failed to load announcements');
        } finally {
            setIsLoading(false);
        }
    };

    const formatDate = (dateString: string): string => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const formatRelativeTime = (dateString: string): string => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins} min ago`;
        if (diffHours < 24) return `${diffHours} hours ago`;
        if (diffDays < 7) return `${diffDays} days ago`;
        return formatDate(dateString);
    };

    const getPriorityIcon = (priority: NotificationPriority) => {
        switch (priority) {
            case NotificationPriority.URGENT:
                return (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                        <line x1="12" y1="9" x2="12" y2="13" />
                        <line x1="12" y1="17" x2="12.01" y2="17" />
                    </svg>
                );
            case NotificationPriority.HIGH:
                return (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                );
            default:
                return (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="16" x2="12" y2="12" />
                        <line x1="12" y1="8" x2="12.01" y2="8" />
                    </svg>
                );
        }
    };

    return (
        <div className="announcements-page">
            {/* Header */}
            <div className="page-header">
                <div className="header-content">
                    <h1>Announcements</h1>
                    <p>Stay updated with the latest NCC news and updates</p>
                </div>
                {isAdmin && (
                    <button className="btn-create">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="12" y1="5" x2="12" y2="19" />
                            <line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                        New Announcement
                    </button>
                )}
            </div>

            {/* Announcements List */}
            {isLoading ? (
                <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Loading announcements...</p>
                </div>
            ) : error ? (
                <div className="error-state">
                    <p>{error}</p>
                    <button onClick={fetchAnnouncements}>Retry</button>
                </div>
            ) : announcements.length === 0 ? (
                <div className="empty-state">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                    </svg>
                    <h3>No Announcements</h3>
                    <p>Check back later for updates</p>
                </div>
            ) : (
                <div className="announcements-list">
                    {announcements.map((announcement) => (
                        <div
                            key={announcement.id}
                            className={`announcement-card ${announcement.isPinned ? 'pinned' : ''}`}
                            onClick={() => setSelectedAnnouncement(announcement)}
                        >
                            {announcement.isPinned && (
                                <div className="pin-badge">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M16 12V4h1c.5 0 1-.5 1-1s-.5-1-1-1H7c-.5 0-1 .5-1 1s.5 1 1 1h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z" />
                                    </svg>
                                    Pinned
                                </div>
                            )}

                            <div className="announcement-header">
                                <div
                                    className="priority-badge"
                                    style={{
                                        background: NotificationPriorityColors[announcement.priority].bg,
                                        color: NotificationPriorityColors[announcement.priority].text,
                                    }}
                                >
                                    {getPriorityIcon(announcement.priority)}
                                    {NotificationPriorityDisplayNames[announcement.priority]}
                                </div>
                                <span className="announcement-time">
                                    {announcement.publishedAt
                                        ? formatRelativeTime(announcement.publishedAt)
                                        : 'Draft'}
                                </span>
                            </div>

                            <h3 className="announcement-title">{announcement.title}</h3>

                            <p className="announcement-preview">
                                {announcement.content.length > 150
                                    ? announcement.content.substring(0, 150) + '...'
                                    : announcement.content}
                            </p>

                            <div className="announcement-footer">
                                {announcement.creator && (
                                    <span className="announcement-author">
                                        By {announcement.creator.firstName} {announcement.creator.lastName}
                                    </span>
                                )}
                                <span className="read-more">Read more →</span>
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
                    <span className="page-info">
                        Page {currentPage} of {totalPages}
                    </span>
                    <button
                        disabled={currentPage >= totalPages}
                        onClick={() => setCurrentPage((p) => p + 1)}
                    >
                        Next
                    </button>
                </div>
            )}

            {/* Detail Modal */}
            {selectedAnnouncement && (
                <div className="modal-overlay" onClick={() => setSelectedAnnouncement(null)}>
                    <div className="modal announcement-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div
                                className="priority-badge large"
                                style={{
                                    background: NotificationPriorityColors[selectedAnnouncement.priority].bg,
                                    color: NotificationPriorityColors[selectedAnnouncement.priority].text,
                                }}
                            >
                                {getPriorityIcon(selectedAnnouncement.priority)}
                                {NotificationPriorityDisplayNames[selectedAnnouncement.priority]}
                            </div>
                            <button
                                className="modal-close"
                                onClick={() => setSelectedAnnouncement(null)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="modal-body">
                            <h2>{selectedAnnouncement.title}</h2>
                            <div className="announcement-meta">
                                {selectedAnnouncement.creator && (
                                    <span>
                                        By {selectedAnnouncement.creator.firstName} {selectedAnnouncement.creator.lastName}
                                    </span>
                                )}
                                {selectedAnnouncement.publishedAt && (
                                    <span>{formatDate(selectedAnnouncement.publishedAt)}</span>
                                )}
                            </div>
                            <div className="announcement-content">
                                {selectedAnnouncement.content.split('\n').map((para, i) => (
                                    <p key={i}>{para}</p>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AnnouncementsPage;
