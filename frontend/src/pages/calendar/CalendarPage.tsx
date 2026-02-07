import React, { useEffect, useState } from 'react';
import { useAppSelector } from '../../store/hooks';
import { calendarService } from '../../services';
import { CalendarEvent, CalendarEventTypes, getEventTypeInfo } from '../../types';
import './CalendarPage.css';

const CalendarPage: React.FC = () => {
    const { user } = useAppSelector((state) => state.auth);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [events, setEvents] = useState<Record<string, CalendarEvent[]>>({});
    const [upcomingEvents, setUpcomingEvents] = useState<CalendarEvent[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

    const isAdmin = user?.role === 'ANO' || user?.role === 'SUPER_ADMIN';

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth() + 1;

    useEffect(() => {
        fetchMonthEvents();
        fetchUpcomingEvents();
    }, [year, month]);

    const fetchMonthEvents = async () => {
        try {
            setIsLoading(true);
            const response = await calendarService.getMonthEvents(year, month);
            setEvents(response.events);
        } catch (err) {
            console.error('Failed to load calendar events', err);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchUpcomingEvents = async () => {
        try {
            const data = await calendarService.getUpcomingEvents(5);
            setUpcomingEvents(data);
        } catch (err) {
            console.error('Failed to load upcoming events', err);
        }
    };

    const getDaysInMonth = (year: number, month: number): number => {
        return new Date(year, month, 0).getDate();
    };

    const getFirstDayOfMonth = (year: number, month: number): number => {
        return new Date(year, month - 1, 1).getDay();
    };

    const formatDate = (dateString: string): string => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const formatTime = (dateString: string): string => {
        return new Date(dateString).toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const previousMonth = () => {
        setCurrentDate(new Date(year, month - 2, 1));
    };

    const nextMonth = () => {
        setCurrentDate(new Date(year, month, 1));
    };

    const goToToday = () => {
        setCurrentDate(new Date());
    };

    const isToday = (day: number): boolean => {
        const today = new Date();
        return (
            day === today.getDate() &&
            month === today.getMonth() + 1 &&
            year === today.getFullYear()
        );
    };

    const getEventsForDay = (day: number): CalendarEvent[] => {
        const dateKey = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        return events[dateKey] || [];
    };

    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December',
    ];

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const daysInMonth = getDaysInMonth(year, month);
    const firstDayOfMonth = getFirstDayOfMonth(year, month);

    const calendarDays = [];
    for (let i = 0; i < firstDayOfMonth; i++) {
        calendarDays.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
        calendarDays.push(day);
    }

    return (
        <div className="calendar-page">
            <div className="calendar-main">
                {/* Calendar Header */}
                <div className="calendar-header">
                    <div className="header-left">
                        <h1>Calendar</h1>
                        <p>View upcoming drills, camps, and events</p>
                    </div>
                    {isAdmin && (
                        <button className="btn-add-event">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="12" y1="5" x2="12" y2="19" />
                                <line x1="5" y1="12" x2="19" y2="12" />
                            </svg>
                            Add Event
                        </button>
                    )}
                </div>

                {/* Calendar Navigation */}
                <div className="calendar-nav">
                    <button className="nav-btn" onClick={previousMonth}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="15 18 9 12 15 6" />
                        </svg>
                    </button>
                    <h2>{monthNames[month - 1]} {year}</h2>
                    <button className="nav-btn" onClick={nextMonth}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="9 18 15 12 9 6" />
                        </svg>
                    </button>
                    <button className="today-btn" onClick={goToToday}>Today</button>
                </div>

                {/* Calendar Grid */}
                <div className="calendar-grid">
                    {/* Day Names */}
                    {dayNames.map((day) => (
                        <div key={day} className="day-name">{day}</div>
                    ))}

                    {/* Calendar Days */}
                    {calendarDays.map((day, index) => {
                        const dayEvents = day ? getEventsForDay(day) : [];

                        return (
                            <div
                                key={index}
                                className={`calendar-day ${day ? '' : 'empty'} ${day && isToday(day) ? 'today' : ''}`}
                            >
                                {day && (
                                    <>
                                        <span className="day-number">{day}</span>
                                        {dayEvents.length > 0 && (
                                            <div className="day-events">
                                                {dayEvents.slice(0, 2).map((event) => {
                                                    const typeInfo = getEventTypeInfo(event.eventType);
                                                    return (
                                                        <div
                                                            key={event.id}
                                                            className="event-dot"
                                                            style={{ background: typeInfo.color }}
                                                            onClick={() => setSelectedEvent(event)}
                                                            title={event.title}
                                                        >
                                                            {event.title.substring(0, 10)}
                                                            {event.title.length > 10 ? '...' : ''}
                                                        </div>
                                                    );
                                                })}
                                                {dayEvents.length > 2 && (
                                                    <span className="more-events">
                                                        +{dayEvents.length - 2} more
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Legend */}
                <div className="calendar-legend">
                    <span className="legend-title">Event Types:</span>
                    {CalendarEventTypes.slice(0, 5).map((type) => (
                        <div key={type.value} className="legend-item">
                            <span className="legend-dot" style={{ background: type.color }}></span>
                            {type.label}
                        </div>
                    ))}
                </div>
            </div>

            {/* Sidebar - Upcoming Events */}
            <div className="calendar-sidebar">
                <h3>Upcoming Events</h3>
                {upcomingEvents.length === 0 ? (
                    <p className="no-events">No upcoming events</p>
                ) : (
                    <div className="upcoming-list">
                        {upcomingEvents.map((event) => {
                            const typeInfo = getEventTypeInfo(event.eventType);
                            return (
                                <div
                                    key={event.id}
                                    className="upcoming-event"
                                    onClick={() => setSelectedEvent(event)}
                                >
                                    <div
                                        className="event-type-bar"
                                        style={{ background: typeInfo.color }}
                                    ></div>
                                    <div className="event-info">
                                        <span className="event-type-label">{typeInfo.label}</span>
                                        <h4>{event.title}</h4>
                                        <p>{formatDate(event.startDate)}</p>
                                        {!event.allDay && <p>{formatTime(event.startDate)}</p>}
                                        {event.location && (
                                            <p className="event-location">📍 {event.location}</p>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Event Detail Modal */}
            {selectedEvent && (
                <div className="modal-overlay" onClick={() => setSelectedEvent(null)}>
                    <div className="modal event-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div
                                className="event-type-badge"
                                style={{ background: getEventTypeInfo(selectedEvent.eventType).color }}
                            >
                                {getEventTypeInfo(selectedEvent.eventType).label}
                            </div>
                            <button
                                className="modal-close"
                                onClick={() => setSelectedEvent(null)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="modal-body">
                            <h2>{selectedEvent.title}</h2>

                            <div className="event-details">
                                <div className="detail-item">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                        <line x1="16" y1="2" x2="16" y2="6" />
                                        <line x1="8" y1="2" x2="8" y2="6" />
                                        <line x1="3" y1="10" x2="21" y2="10" />
                                    </svg>
                                    <span>
                                        {formatDate(selectedEvent.startDate)}
                                        {selectedEvent.endDate && ` - ${formatDate(selectedEvent.endDate)}`}
                                    </span>
                                </div>
                                {!selectedEvent.allDay && (
                                    <div className="detail-item">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <circle cx="12" cy="12" r="10" />
                                            <polyline points="12 6 12 12 16 14" />
                                        </svg>
                                        <span>{formatTime(selectedEvent.startDate)}</span>
                                    </div>
                                )}
                                {selectedEvent.location && (
                                    <div className="detail-item">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                            <circle cx="12" cy="10" r="3" />
                                        </svg>
                                        <span>{selectedEvent.location}</span>
                                    </div>
                                )}
                            </div>

                            {selectedEvent.description && (
                                <div className="event-description">
                                    <h4>Description</h4>
                                    <p>{selectedEvent.description}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CalendarPage;
