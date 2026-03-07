import { useState, useEffect } from 'react';
import { reportsService } from '../../services';
import {
    ComplianceSummary,
    CadetSearchResult,
    AttendanceReport,
    SearchCadetsParams,
    Wing,
} from '../../types';
import './ReportsPage.css';

// Icons
const SearchIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
    </svg>
);

const DownloadIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
);

const RefreshIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M23 4v6h-6" />
        <path d="M1 20v-6h6" />
        <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </svg>
);

type TabType = 'compliance' | 'search' | 'attendance';

export function ReportsPage() {
    const [activeTab, setActiveTab] = useState<TabType>('compliance');
    const [loading, setLoading] = useState(true);
    const [compliance, setCompliance] = useState<ComplianceSummary | null>(null);
    const [searchResults, setSearchResults] = useState<CadetSearchResult[]>([]);
    const [searchTotal, setSearchTotal] = useState(0);
    const [attendanceReport, setAttendanceReport] = useState<AttendanceReport | null>(null);

    // Search filters
    const [searchQuery, setSearchQuery] = useState('');
    const [wingFilter, setWingFilter] = useState('');
    const [minAttendance, setMinAttendance] = useState('');
    const [isVerified, setIsVerified] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [isExporting, setIsExporting] = useState(false);

    useEffect(() => {
        loadComplianceData();
    }, []);

    const loadComplianceData = async () => {
        setLoading(true);
        try {
            const data = await reportsService.getComplianceSummary();
            setCompliance(data);
        } catch (error) {
            console.error('Failed to load compliance data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async () => {
        setLoading(true);
        try {
            const params: SearchCadetsParams = {
                query: searchQuery || undefined,
                wing: wingFilter as Wing || undefined,
                minAttendance: minAttendance ? parseInt(minAttendance) : undefined,
                isVerified: isVerified === '' ? undefined : isVerified === 'true',
                page: currentPage,
                limit: 10,
            };
            const result = await reportsService.searchCadets(params);
            setSearchResults(result.data);
            setSearchTotal(result.total);
        } catch (error) {
            console.error('Failed to search cadets:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadAttendanceReport = async () => {
        setLoading(true);
        try {
            const report = await reportsService.getAttendanceReport({});
            setAttendanceReport(report);
        } catch (error) {
            console.error('Failed to load attendance report:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleTabChange = (tab: TabType) => {
        setActiveTab(tab);
        if (tab === 'compliance' && !compliance) {
            loadComplianceData();
        } else if (tab === 'search' && searchResults.length === 0) {
            handleSearch();
        } else if (tab === 'attendance' && !attendanceReport) {
            loadAttendanceReport();
        }
    };

    const getAttendanceColor = (percentage: number) => {
        if (percentage >= 75) return 'success';
        if (percentage >= 50) return 'warning';
        return 'danger';
    };

    const getInitials = (firstName: string, lastName: string) => {
        return `${firstName[0]}${lastName[0]}`.toUpperCase();
    };

    const calculatePercentage = (value: number, total: number) => {
        return total > 0 ? Math.round((value / total) * 100) : 0;
    };

    const handleExportCadets = async () => {
        if (isExporting) return;
        setIsExporting(true);
        try {
            const params: SearchCadetsParams = {
                query: searchQuery || undefined,
                wing: wingFilter as Wing || undefined,
                minAttendance: minAttendance ? parseInt(minAttendance) : undefined,
                isVerified: isVerified === '' ? undefined : isVerified === 'true',
            };
            const blob = await reportsService.exportCadets(params);
            
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `cadets_export_${new Date().toISOString().split('T')[0]}.csv`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Failed to export:', error);
            alert('Failed to export cadets. Please try again.');
        } finally {
            setIsExporting(false);
        }
    };

    const handleExportAttendance = async () => {
        if (isExporting) return;
        setIsExporting(true);
        try {
            const blob = await reportsService.exportAttendance({});
            
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `attendance_report_${new Date().toISOString().split('T')[0]}.csv`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Failed to export:', error);
            alert('Failed to export attendance. Please try again.');
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <div className="reports-page">
            {/* Header */}
            <div className="reports-header">
                <h1>📊 Reports & Compliance</h1>
                <p>View unit compliance, search cadets, and generate reports</p>
            </div>

            {/* Tabs */}
            <div className="tabs">
                <button
                    className={`tab-btn ${activeTab === 'compliance' ? 'active' : ''}`}
                    onClick={() => handleTabChange('compliance')}
                >
                    📈 Compliance Dashboard
                </button>
                <button
                    className={`tab-btn ${activeTab === 'search' ? 'active' : ''}`}
                    onClick={() => handleTabChange('search')}
                >
                    🔍 Search Cadets
                </button>
                <button
                    className={`tab-btn ${activeTab === 'attendance' ? 'active' : ''}`}
                    onClick={() => handleTabChange('attendance')}
                >
                    📋 Attendance Report
                </button>
            </div>

            {/* Loading State */}
            {loading && (
                <div className="loading-container">
                    <div className="spinner" />
                    <p>Loading data...</p>
                </div>
            )}

            {/* Compliance Dashboard Tab */}
            {!loading && activeTab === 'compliance' && compliance && (
                <>
                    {/* Stats Cards */}
                    <div className="compliance-grid">
                        <div className="stat-card">
                            <div className="icon primary">👥</div>
                            <div className="value">{compliance.totalCadets}</div>
                            <div className="label">Total Cadets</div>
                        </div>
                        <div className="stat-card">
                            <div className="icon success">✓</div>
                            <div className="value">{compliance.verifiedCadets}</div>
                            <div className="label">Verified</div>
                        </div>
                        <div className="stat-card">
                            <div className="icon info">🟢</div>
                            <div className="value">{compliance.activeCadets}</div>
                            <div className="label">Active</div>
                        </div>
                        <div className="stat-card">
                            <div className="icon warning">⚠️</div>
                            <div className="value">{compliance.pendingDisciplinaryActions}</div>
                            <div className="label">Pending Actions</div>
                        </div>
                    </div>

                    {/* Charts */}
                    <div className="charts-grid">
                        {/* Attendance Compliance */}
                        <div className="chart-card">
                            <h3>📊 Attendance Compliance</h3>
                            <div className="progress-item">
                                <div className="progress-label">
                                    <span>Above 75%</span>
                                    <strong>{compliance.cadetsAbove75} cadets</strong>
                                </div>
                                <div className="progress-bar">
                                    <div
                                        className="progress-fill success"
                                        style={{ width: `${calculatePercentage(compliance.cadetsAbove75, compliance.totalCadets)}%` }}
                                    />
                                </div>
                            </div>
                            <div className="progress-item">
                                <div className="progress-label">
                                    <span>50-75%</span>
                                    <strong>{compliance.cadetsBetween50And75} cadets</strong>
                                </div>
                                <div className="progress-bar">
                                    <div
                                        className="progress-fill warning"
                                        style={{ width: `${calculatePercentage(compliance.cadetsBetween50And75, compliance.totalCadets)}%` }}
                                    />
                                </div>
                            </div>
                            <div className="progress-item">
                                <div className="progress-label">
                                    <span>Below 50%</span>
                                    <strong>{compliance.cadetsBelow50} cadets</strong>
                                </div>
                                <div className="progress-bar">
                                    <div
                                        className="progress-fill danger"
                                        style={{ width: `${calculatePercentage(compliance.cadetsBelow50, compliance.totalCadets)}%` }}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Document Compliance */}
                        <div className="chart-card">
                            <h3>📄 Document Compliance</h3>
                            <div className="progress-item">
                                <div className="progress-label">
                                    <span>ID Proof Uploaded</span>
                                    <strong>{calculatePercentage(compliance.cadetsWithIdProof, compliance.totalCadets)}%</strong>
                                </div>
                                <div className="progress-bar">
                                    <div
                                        className="progress-fill primary"
                                        style={{ width: `${calculatePercentage(compliance.cadetsWithIdProof, compliance.totalCadets)}%` }}
                                    />
                                </div>
                            </div>
                            <div className="progress-item">
                                <div className="progress-label">
                                    <span>Medical Documents</span>
                                    <strong>{calculatePercentage(compliance.cadetsWithMedicalDocs, compliance.totalCadets)}%</strong>
                                </div>
                                <div className="progress-bar">
                                    <div
                                        className="progress-fill primary"
                                        style={{ width: `${calculatePercentage(compliance.cadetsWithMedicalDocs, compliance.totalCadets)}%` }}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Medical Compliance */}
                        <div className="chart-card">
                            <h3>🏥 Medical Info Compliance</h3>
                            <div className="progress-item">
                                <div className="progress-label">
                                    <span>Emergency Contact</span>
                                    <strong>{calculatePercentage(compliance.cadetsWithEmergencyContact, compliance.totalCadets)}%</strong>
                                </div>
                                <div className="progress-bar">
                                    <div
                                        className="progress-fill success"
                                        style={{ width: `${calculatePercentage(compliance.cadetsWithEmergencyContact, compliance.totalCadets)}%` }}
                                    />
                                </div>
                            </div>
                            <div className="progress-item">
                                <div className="progress-label">
                                    <span>Blood Group</span>
                                    <strong>{calculatePercentage(compliance.cadetsWithBloodGroup, compliance.totalCadets)}%</strong>
                                </div>
                                <div className="progress-bar">
                                    <div
                                        className="progress-fill success"
                                        style={{ width: `${calculatePercentage(compliance.cadetsWithBloodGroup, compliance.totalCadets)}%` }}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Wing Distribution */}
                        <div className="chart-card">
                            <h3>🎖️ Wing Distribution</h3>
                            {compliance.byWing.map(wing => (
                                <div key={wing.wing} className="progress-item">
                                    <div className="progress-label">
                                        <span>{wing.wing} Wing</span>
                                        <strong>{wing.count} cadets ({wing.avgAttendance}% avg)</strong>
                                    </div>
                                    <div className="progress-bar">
                                        <div
                                            className="progress-fill primary"
                                            style={{ width: `${calculatePercentage(wing.count, compliance.totalCadets)}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </>
            )}

            {/* Search Tab */}
            {!loading && activeTab === 'search' && (
                <>
                    <div className="search-section">
                        <div className="search-header">
                            <h3>🔍 Search & Filter Cadets</h3>
                        </div>
                        <div className="filters-grid">
                            <div className="filter-group">
                                <label>Search</label>
                                <input
                                    type="text"
                                    placeholder="Name, Reg No, Email..."
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <div className="filter-group">
                                <label>Wing</label>
                                <select value={wingFilter} onChange={e => setWingFilter(e.target.value)}>
                                    <option value="">All Wings</option>
                                    <option value="ARMY">Army</option>
                                    <option value="NAVY">Navy</option>
                                    <option value="AIR">Air Force</option>
                                </select>
                            </div>
                            <div className="filter-group">
                                <label>Min Attendance %</label>
                                <input
                                    type="number"
                                    placeholder="e.g., 75"
                                    value={minAttendance}
                                    onChange={e => setMinAttendance(e.target.value)}
                                    min="0"
                                    max="100"
                                />
                            </div>
                            <div className="filter-group">
                                <label>Verification Status</label>
                                <select value={isVerified} onChange={e => setIsVerified(e.target.value)}>
                                    <option value="">All</option>
                                    <option value="true">Verified</option>
                                    <option value="false">Unverified</option>
                                </select>
                            </div>
                        </div>
                        <div className="search-actions">
                            <button className="btn-primary" onClick={handleSearch}>
                                <SearchIcon /> Search
                            </button>
                            <button className="btn-secondary" onClick={() => {
                                setSearchQuery('');
                                setWingFilter('');
                                setMinAttendance('');
                                setIsVerified('');
                            }}>
                                <RefreshIcon /> Reset
                            </button>
                        </div>
                    </div>

                    <div className="results-section">
                        <div className="results-header">
                            <h3>Search Results</h3>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <span className="results-count">{searchTotal} cadets found</span>
                                <button
                                    className="btn-export"
                                    onClick={handleExportCadets}
                                    disabled={isExporting}
                                >
                                    <DownloadIcon /> {isExporting ? 'Exporting...' : 'Export CSV'}
                                </button>
                            </div>
                        </div>

                        {searchResults.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-state-icon">🔍</div>
                                <h4>No cadets found</h4>
                                <p>Try adjusting your search filters</p>
                            </div>
                        ) : (
                            <table className="results-table">
                                <thead>
                                    <tr>
                                        <th>Cadet</th>
                                        <th>Wing</th>
                                        <th>Rank</th>
                                        <th>Status</th>
                                        <th>Attendance</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {searchResults.map(cadet => (
                                        <tr key={cadet.id}>
                                            <td>
                                                <div className="cadet-info">
                                                    <div className="cadet-avatar">
                                                        {getInitials(cadet.firstName, cadet.lastName)}
                                                    </div>
                                                    <div>
                                                        <div className="cadet-name">{cadet.firstName} {cadet.lastName}</div>
                                                        <div className="cadet-reg">{cadet.regimentalNumber}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>{cadet.wing || '-'}</td>
                                            <td>{cadet.rank || '-'}</td>
                                            <td>
                                                <span className={`badge ${cadet.isVerified ? 'success' : 'warning'}`}>
                                                    {cadet.isVerified ? 'Verified' : 'Pending'}
                                                </span>
                                            </td>
                                            <td>
                                                {cadet.attendancePercentage !== undefined ? (
                                                    <div className="attendance-bar">
                                                        <div className="attendance-progress">
                                                            <div
                                                                className={`attendance-fill ${getAttendanceColor(cadet.attendancePercentage)}`}
                                                                style={{
                                                                    width: `${cadet.attendancePercentage}%`,
                                                                    background: cadet.attendancePercentage >= 75 ? '#10b981' :
                                                                        cadet.attendancePercentage >= 50 ? '#f59e0b' : '#ef4444'
                                                                }}
                                                            />
                                                        </div>
                                                        <span className="attendance-value">{cadet.attendancePercentage}%</span>
                                                    </div>
                                                ) : '-'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}

                        {/* Pagination */}
                        {searchTotal > 10 && (
                            <div className="pagination">
                                <button
                                    className="page-btn"
                                    disabled={currentPage === 1}
                                    onClick={() => { setCurrentPage(p => p - 1); handleSearch(); }}
                                >
                                    ‹
                                </button>
                                {Array.from({ length: Math.min(5, Math.ceil(searchTotal / 10)) }, (_, i) => (
                                    <button
                                        key={i + 1}
                                        className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`}
                                        onClick={() => { setCurrentPage(i + 1); handleSearch(); }}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                                <button
                                    className="page-btn"
                                    disabled={currentPage >= Math.ceil(searchTotal / 10)}
                                    onClick={() => { setCurrentPage(p => p + 1); handleSearch(); }}
                                >
                                    ›
                                </button>
                            </div>
                        )}
                    </div>
                </>
            )}

            {/* Attendance Report Tab */}
            {!loading && activeTab === 'attendance' && attendanceReport && (
                <>
                    <div className="compliance-grid">
                        <div className="stat-card">
                            <div className="icon primary">📅</div>
                            <div className="value">{attendanceReport.totalDrills}</div>
                            <div className="label">Total Drills</div>
                        </div>
                        <div className="stat-card">
                            <div className="icon success">📊</div>
                            <div className="value">{attendanceReport.avgAttendance}%</div>
                            <div className="label">Avg Attendance</div>
                        </div>
                        <div className="stat-card">
                            <div className="icon info">👥</div>
                            <div className="value">{attendanceReport.cadets.length}</div>
                            <div className="label">Cadets Tracked</div>
                        </div>
                    </div>

                    <div className="results-section">
                        <div className="results-header">
                            <h3>Attendance Details</h3>
                            <button
                                className="btn-export"
                                onClick={handleExportAttendance}
                                disabled={isExporting}
                            >
                                <DownloadIcon /> {isExporting ? 'Exporting...' : 'Export CSV'}
                            </button>
                        </div>

                        <table className="results-table">
                            <thead>
                                <tr>
                                    <th>Cadet</th>
                                    <th>Present</th>
                                    <th>Absent</th>
                                    <th>Late</th>
                                    <th>Percentage</th>
                                </tr>
                            </thead>
                            <tbody>
                                {attendanceReport.cadets.slice(0, 20).map(cadet => (
                                    <tr key={cadet.id}>
                                        <td>
                                            <div>
                                                <div className="cadet-name">{cadet.name}</div>
                                                <div className="cadet-reg">{cadet.regimentalNumber}</div>
                                            </div>
                                        </td>
                                        <td>
                                            <span className="badge success">{cadet.present}</span>
                                        </td>
                                        <td>
                                            <span className="badge danger">{cadet.absent}</span>
                                        </td>
                                        <td>
                                            <span className="badge warning">{cadet.late}</span>
                                        </td>
                                        <td>
                                            <div className="attendance-bar">
                                                <div className="attendance-progress">
                                                    <div
                                                        className="attendance-fill"
                                                        style={{
                                                            width: `${cadet.percentage}%`,
                                                            background: cadet.percentage >= 75 ? '#10b981' :
                                                                cadet.percentage >= 50 ? '#f59e0b' : '#ef4444'
                                                        }}
                                                    />
                                                </div>
                                                <span className="attendance-value">{cadet.percentage}%</span>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
    );
}

export default ReportsPage;
