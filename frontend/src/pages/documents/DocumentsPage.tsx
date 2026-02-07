import React, { useEffect, useState, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    fetchMyDocuments,
    uploadDocument,
    deleteDocument,
} from '../../store/slices/documentsSlice';
import {
    DocumentType,
    DocumentTypeDisplayNames,
    Document,
} from '../../types';
import { documentsService } from '../../services';
import './DocumentsPage.css';

const DocumentsPage: React.FC = () => {
    const dispatch = useAppDispatch();
    const { documents, isLoading, isUploading, error } = useAppSelector(
        (state) => state.documents
    );

    const [showUploadModal, setShowUploadModal] = useState(false);
    const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
    const [filterType, setFilterType] = useState<DocumentType | ''>('');
    const [filterVerified, setFilterVerified] = useState<'' | 'true' | 'false'>('');

    // Upload form state
    const [uploadForm, setUploadForm] = useState({
        type: '' as DocumentType | '',
        name: '',
        expiryDate: '',
    });
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        dispatch(fetchMyDocuments({
            type: filterType || undefined,
            isVerified: filterVerified === '' ? undefined : filterVerified === 'true',
        }));
    }, [dispatch, filterType, filterVerified]);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Validate file
            if (file.size > 5 * 1024 * 1024) {
                alert('File size must be less than 5MB');
                return;
            }

            const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
            if (!allowedTypes.includes(file.type)) {
                alert('Only PDF, PNG, and JPG files are allowed');
                return;
            }

            setSelectedFile(file);
            if (!uploadForm.name) {
                setUploadForm((prev) => ({
                    ...prev,
                    name: file.name.replace(/\.[^/.]+$/, ''),
                }));
            }
        }
    };

    const handleUpload = async () => {
        if (!selectedFile || !uploadForm.type || !uploadForm.name) {
            alert('Please fill in all required fields');
            return;
        }

        await dispatch(
            uploadDocument({
                type: uploadForm.type as DocumentType,
                name: uploadForm.name,
                file: selectedFile,
                expiryDate: uploadForm.expiryDate || undefined,
            })
        );

        // Reset form
        setShowUploadModal(false);
        setUploadForm({ type: '', name: '', expiryDate: '' });
        setSelectedFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleDelete = async (doc: Document) => {
        if (window.confirm(`Are you sure you want to delete "${doc.name}"?`)) {
            await dispatch(deleteDocument(doc.id));
        }
    };

    const handleViewDocument = (doc: Document) => {
        const url = documentsService.getDocumentUrl(doc.filePath);
        window.open(url, '_blank');
    };

    const formatFileSize = (bytes: number): string => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    const formatDate = (dateString: string): string => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const isExpiringSoon = (expiryDate: string | undefined): boolean => {
        if (!expiryDate) return false;
        const expiry = new Date(expiryDate);
        const now = new Date();
        const daysUntilExpiry = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        return daysUntilExpiry <= 30 && daysUntilExpiry > 0;
    };

    const isExpired = (expiryDate: string | undefined): boolean => {
        if (!expiryDate) return false;
        return new Date(expiryDate) < new Date();
    };

    return (
        <div className="documents-page">
            {/* Header */}
            <div className="documents-header">
                <div className="header-content">
                    <h1>My Documents</h1>
                    <p>Upload and manage your NCC documents</p>
                </div>
                <button
                    className="btn-upload"
                    onClick={() => setShowUploadModal(true)}
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    Upload Document
                </button>
            </div>

            {/* Filters */}
            <div className="documents-filters">
                <div className="filter-group">
                    <label>Document Type</label>
                    <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value as DocumentType | '')}
                    >
                        <option value="">All Types</option>
                        {Object.entries(DocumentTypeDisplayNames).map(([key, value]) => (
                            <option key={key} value={key}>{value}</option>
                        ))}
                    </select>
                </div>
                <div className="filter-group">
                    <label>Status</label>
                    <select
                        value={filterVerified}
                        onChange={(e) => setFilterVerified(e.target.value as '' | 'true' | 'false')}
                    >
                        <option value="">All Status</option>
                        <option value="true">Verified</option>
                        <option value="false">Pending</option>
                    </select>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="error-banner">
                    <p>{error}</p>
                </div>
            )}

            {/* Documents Grid */}
            {isLoading ? (
                <div className="documents-loading">
                    <div className="spinner"></div>
                    <p>Loading documents...</p>
                </div>
            ) : documents.length === 0 ? (
                <div className="documents-empty">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <line x1="12" y1="18" x2="12" y2="12" />
                        <line x1="9" y1="15" x2="15" y2="15" />
                    </svg>
                    <h3>No Documents Found</h3>
                    <p>Upload your first document to get started</p>
                    <button
                        className="btn-upload-empty"
                        onClick={() => setShowUploadModal(true)}
                    >
                        Upload Document
                    </button>
                </div>
            ) : (
                <div className="documents-grid">
                    {documents.map((doc) => (
                        <div
                            key={doc.id}
                            className={`document-card ${isExpired(doc.expiryDate) ? 'expired' : ''} ${isExpiringSoon(doc.expiryDate) ? 'expiring-soon' : ''}`}
                        >
                            <div className="document-icon">
                                {doc.mimeType.includes('pdf') ? (
                                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                        <polyline points="14 2 14 8 20 8" />
                                        <path d="M10 12h4" />
                                        <path d="M10 16h4" />
                                    </svg>
                                ) : (
                                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                                        <circle cx="8.5" cy="8.5" r="1.5" />
                                        <polyline points="21 15 16 10 5 21" />
                                    </svg>
                                )}
                            </div>

                            <div className="document-info">
                                <h3>{doc.name}</h3>
                                <p className="document-type">
                                    {DocumentTypeDisplayNames[doc.type]}
                                </p>
                                <div className="document-meta">
                                    <span>{formatFileSize(doc.fileSize)}</span>
                                    <span>•</span>
                                    <span>{formatDate(doc.createdAt)}</span>
                                </div>
                            </div>

                            <div className="document-status">
                                {doc.isVerified ? (
                                    <span className="status-verified">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <polyline points="20 6 9 17 4 12" />
                                        </svg>
                                        Verified
                                    </span>
                                ) : (
                                    <span className="status-pending">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <circle cx="12" cy="12" r="10" />
                                            <polyline points="12 6 12 12 16 14" />
                                        </svg>
                                        Pending
                                    </span>
                                )}
                            </div>

                            {doc.expiryDate && (
                                <div className={`document-expiry ${isExpired(doc.expiryDate) ? 'expired' : ''} ${isExpiringSoon(doc.expiryDate) ? 'expiring' : ''}`}>
                                    {isExpired(doc.expiryDate) ? (
                                        <>Expired on {formatDate(doc.expiryDate)}</>
                                    ) : (
                                        <>Expires: {formatDate(doc.expiryDate)}</>
                                    )}
                                </div>
                            )}

                            <div className="document-actions">
                                <button
                                    className="btn-view"
                                    onClick={() => handleViewDocument(doc)}
                                    title="View Document"
                                >
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                        <circle cx="12" cy="12" r="3" />
                                    </svg>
                                </button>
                                <button
                                    className="btn-details"
                                    onClick={() => setSelectedDocument(doc)}
                                    title="Details"
                                >
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <circle cx="12" cy="12" r="10" />
                                        <line x1="12" y1="16" x2="12" y2="12" />
                                        <line x1="12" y1="8" x2="12.01" y2="8" />
                                    </svg>
                                </button>
                                {!doc.isVerified && (
                                    <button
                                        className="btn-delete"
                                        onClick={() => handleDelete(doc)}
                                        title="Delete"
                                    >
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <polyline points="3 6 5 6 21 6" />
                                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                        </svg>
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Upload Modal */}
            {showUploadModal && (
                <div className="modal-overlay" onClick={() => setShowUploadModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Upload Document</h2>
                            <button
                                className="modal-close"
                                onClick={() => setShowUploadModal(false)}
                            >
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="18" y1="6" x2="6" y2="18" />
                                    <line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                            </button>
                        </div>

                        <div className="upload-form">
                            <div className="dropzone">
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileSelect}
                                    accept=".pdf,.png,.jpg,.jpeg"
                                    id="file-upload"
                                />
                                <label htmlFor="file-upload" className="dropzone-label">
                                    {selectedFile ? (
                                        <div className="selected-file">
                                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                                <polyline points="14 2 14 8 20 8" />
                                            </svg>
                                            <span>{selectedFile.name}</span>
                                            <span className="file-size">{formatFileSize(selectedFile.size)}</span>
                                        </div>
                                    ) : (
                                        <>
                                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                                <polyline points="17 8 12 3 7 8" />
                                                <line x1="12" y1="3" x2="12" y2="15" />
                                            </svg>
                                            <span>Drag & drop or click to select</span>
                                            <span className="file-hint">PDF, PNG, JPG (max 5MB)</span>
                                        </>
                                    )}
                                </label>
                            </div>

                            <div className="form-group">
                                <label>Document Type *</label>
                                <select
                                    value={uploadForm.type}
                                    onChange={(e) => setUploadForm((prev) => ({ ...prev, type: e.target.value as DocumentType }))}
                                >
                                    <option value="">Select Type</option>
                                    {Object.entries(DocumentTypeDisplayNames).map(([key, value]) => (
                                        <option key={key} value={key}>{value}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Document Name *</label>
                                <input
                                    type="text"
                                    value={uploadForm.name}
                                    onChange={(e) => setUploadForm((prev) => ({ ...prev, name: e.target.value }))}
                                    placeholder="Enter document name"
                                />
                            </div>

                            <div className="form-group">
                                <label>Expiry Date (optional)</label>
                                <input
                                    type="date"
                                    value={uploadForm.expiryDate}
                                    onChange={(e) => setUploadForm((prev) => ({ ...prev, expiryDate: e.target.value }))}
                                />
                            </div>
                        </div>

                        <div className="modal-actions">
                            <button
                                className="btn-cancel"
                                onClick={() => setShowUploadModal(false)}
                                disabled={isUploading}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn-upload-submit"
                                onClick={handleUpload}
                                disabled={isUploading || !selectedFile || !uploadForm.type || !uploadForm.name}
                            >
                                {isUploading ? 'Uploading...' : 'Upload'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Document Details Modal */}
            {selectedDocument && (
                <div className="modal-overlay" onClick={() => setSelectedDocument(null)}>
                    <div className="modal-content details-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Document Details</h2>
                            <button
                                className="modal-close"
                                onClick={() => setSelectedDocument(null)}
                            >
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="18" y1="6" x2="6" y2="18" />
                                    <line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                            </button>
                        </div>

                        <div className="details-content">
                            <div className="detail-row">
                                <span className="detail-label">Name</span>
                                <span className="detail-value">{selectedDocument.name}</span>
                            </div>
                            <div className="detail-row">
                                <span className="detail-label">Type</span>
                                <span className="detail-value">
                                    {DocumentTypeDisplayNames[selectedDocument.type]}
                                </span>
                            </div>
                            <div className="detail-row">
                                <span className="detail-label">File Size</span>
                                <span className="detail-value">
                                    {formatFileSize(selectedDocument.fileSize)}
                                </span>
                            </div>
                            <div className="detail-row">
                                <span className="detail-label">Uploaded On</span>
                                <span className="detail-value">
                                    {formatDate(selectedDocument.createdAt)}
                                </span>
                            </div>
                            <div className="detail-row">
                                <span className="detail-label">Status</span>
                                <span className={`detail-value status ${selectedDocument.isVerified ? 'verified' : 'pending'}`}>
                                    {selectedDocument.isVerified ? 'Verified' : 'Pending Verification'}
                                </span>
                            </div>
                            {selectedDocument.isVerified && selectedDocument.verifiedAt && (
                                <div className="detail-row">
                                    <span className="detail-label">Verified On</span>
                                    <span className="detail-value">
                                        {formatDate(selectedDocument.verifiedAt)}
                                    </span>
                                </div>
                            )}
                            {selectedDocument.expiryDate && (
                                <div className="detail-row">
                                    <span className="detail-label">Expiry Date</span>
                                    <span className={`detail-value ${isExpired(selectedDocument.expiryDate) ? 'expired' : ''}`}>
                                        {formatDate(selectedDocument.expiryDate)}
                                        {isExpired(selectedDocument.expiryDate) && ' (Expired)'}
                                    </span>
                                </div>
                            )}
                        </div>

                        <div className="modal-actions">
                            <button
                                className="btn-view-full"
                                onClick={() => handleViewDocument(selectedDocument)}
                            >
                                Open Document
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DocumentsPage;
