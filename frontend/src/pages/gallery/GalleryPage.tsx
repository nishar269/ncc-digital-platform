import { useState, useEffect } from 'react';
import { galleryService } from '../../services';
import { GalleryImage, CreateGalleryImageRequest, UserRole } from '../../types';
import { useAppSelector } from '../../store/hooks';
import './GalleryPage.css';

// Icons
const PlusIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
);

const StarIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
);

const TrashIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="3 6 5 6 21 6" />
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
);

const CloseIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
);

const ChevronLeftIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="15 18 9 12 15 6" />
    </svg>
);

const ChevronRightIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="9 18 15 12 9 6" />
    </svg>
);

const UploadIcon = () => (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
);

// Demo images for gallery (replace with actual backend data in production)
const DEMO_IMAGES = [
    { id: '1', title: 'RDC Camp 2024', category: 'Camps', imagePath: 'https://images.unsplash.com/photo-1517164850305-99a3e65bb47e?w=400', isHomepage: true },
    { id: '2', title: 'Annual Parade', category: 'Events', imagePath: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400', isHomepage: false },
    { id: '3', title: 'Independence Day', category: 'Events', imagePath: 'https://images.unsplash.com/photo-1532375810709-75b1da00537c?w=400', isHomepage: true },
    { id: '4', title: 'Trekking Adventure', category: 'Adventure', imagePath: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=400', isHomepage: false },
    { id: '5', title: 'Award Ceremony', category: 'Events', imagePath: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400', isHomepage: true },
    { id: '6', title: 'CATC Training', category: 'Camps', imagePath: 'https://images.unsplash.com/photo-1526976668912-1a811878dd37?w=400', isHomepage: false },
    { id: '7', title: 'Cultural Event', category: 'Events', imagePath: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=400', isHomepage: false },
    { id: '8', title: 'Rifle Training', category: 'Training', imagePath: 'https://images.unsplash.com/photo-1509822929063-6b6cfc9b42f2?w=400', isHomepage: false },
    { id: '9', title: 'Republic Day', category: 'Events', imagePath: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=400', isHomepage: true },
    { id: '10', title: 'NCC Day Celebration', category: 'Events', imagePath: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=400', isHomepage: false },
    { id: '11', title: 'Camp Fire Night', category: 'Camps', imagePath: 'https://images.unsplash.com/photo-1504851149312-7a075b496cc7?w=400', isHomepage: false },
    { id: '12', title: 'March Past', category: 'Training', imagePath: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400', isHomepage: false },
];

export function GalleryPage() {
    const { user } = useAppSelector((state) => state.auth);
    const [images, setImages] = useState<GalleryImage[]>([]);
    const [categories, setCategories] = useState<string[]>(['All', 'Events', 'Camps', 'Training', 'Adventure']);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [loading, setLoading] = useState(true);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [lightboxImage, setLightboxImage] = useState<GalleryImage | null>(null);
    const [lightboxIndex, setLightboxIndex] = useState(0);

    const isAdminOrAno = user?.role === UserRole.ANO || user?.role === UserRole.SUPER_ADMIN;

    useEffect(() => {
        loadGallery();
    }, []);

    const loadGallery = async () => {
        setLoading(true);
        try {
            const response = await galleryService.getImages({ limit: 50 });
            if (response.data.length > 0) {
                setImages(response.data);
            } else {
                // Use demo images if no data
                setImages(DEMO_IMAGES as GalleryImage[]);
            }
        } catch (error) {
            console.error('Failed to load gallery:', error);
            // Use demo images on error
            setImages(DEMO_IMAGES as GalleryImage[]);
        } finally {
            setLoading(false);
        }
    };

    const filteredImages = selectedCategory === 'All'
        ? images
        : images.filter(img => img.category === selectedCategory);

    const handleToggleHomepage = async (id: string) => {
        // Check if it's a demo image
        const isDemoImage = DEMO_IMAGES.some(img => img.id === id);
        if (isDemoImage) {
            // Just update local state for demo images
            setImages(prev => prev.map(img =>
                img.id === id ? { ...img, isHomepage: !img.isHomepage } : img
            ));
            return;
        }

        try {
            await galleryService.toggleHomepage(id);
            setImages(prev => prev.map(img =>
                img.id === id ? { ...img, isHomepage: !img.isHomepage } : img
            ));
        } catch (error: any) {
            console.error('Failed to toggle homepage:', error);
            alert(error?.message || 'Failed to update image. Please try again.');
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this image?')) return;

        // Check if it's a demo image (demo images have simple numeric IDs)
        const isDemoImage = DEMO_IMAGES.some(img => img.id === id);
        if (isDemoImage) {
            // Just remove from local state - demo images aren't in the database
            setImages(prev => prev.filter(img => img.id !== id));
            return;
        }

        try {
            await galleryService.deleteImage(id);
            setImages(prev => prev.filter(img => img.id !== id));
        } catch (error: any) {
            console.error('Failed to delete image:', error);
            alert(error?.message || 'Failed to delete image. Please try again.');
        }
    };

    const openLightbox = (image: GalleryImage) => {
        const index = filteredImages.findIndex(img => img.id === image.id);
        setLightboxIndex(index);
        setLightboxImage(image);
    };

    const navigateLightbox = (direction: 'prev' | 'next') => {
        const newIndex = direction === 'prev'
            ? (lightboxIndex - 1 + filteredImages.length) % filteredImages.length
            : (lightboxIndex + 1) % filteredImages.length;
        setLightboxIndex(newIndex);
        setLightboxImage(filteredImages[newIndex]);
    };

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!lightboxImage) return;

            if (e.key === 'Escape') {
                setLightboxImage(null);
            } else if (e.key === 'ArrowLeft') {
                navigateLightbox('prev');
            } else if (e.key === 'ArrowRight') {
                navigateLightbox('next');
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [lightboxImage, lightboxIndex]);

    return (
        <div className="gallery-page">
            {/* Header */}
            <div className="gallery-header">
                <h1>📸 Photo Gallery</h1>
                <p>Moments captured from NCC activities, camps, and events</p>
            </div>

            {/* Controls */}
            <div className="gallery-controls">
                <div className="category-tabs">
                    {categories.map(category => (
                        <button
                            key={category}
                            className={`category-tab ${selectedCategory === category ? 'active' : ''}`}
                            onClick={() => setSelectedCategory(category)}
                        >
                            {category}
                        </button>
                    ))}
                </div>

                {isAdminOrAno && (
                    <button className="upload-btn" onClick={() => setShowUploadModal(true)}>
                        <PlusIcon />
                        Upload Photo
                    </button>
                )}
            </div>

            {/* Loading */}
            {loading && (
                <div className="gallery-skeleton">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                        <div
                            key={i}
                            className={`skeleton-item h${(i % 4) + 1}`}
                        />
                    ))}
                </div>
            )}

            {/* Gallery Grid */}
            {!loading && filteredImages.length > 0 && (
                <div className="gallery-grid">
                    {filteredImages.map((image, index) => (
                        <div
                            key={image.id}
                            className="gallery-item"
                            onClick={() => openLightbox(image)}
                        >
                            <img
                                src={image.imagePath}
                                alt={image.title || 'Gallery image'}
                                loading="lazy"
                            />

                            {image.isHomepage && (
                                <div className="homepage-badge">
                                    <StarIcon /> Homepage
                                </div>
                            )}

                            {isAdminOrAno && (
                                <div className="gallery-item-actions" onClick={e => e.stopPropagation()}>
                                    <button
                                        className={`gallery-action-btn homepage ${image.isHomepage ? 'active' : ''}`}
                                        onClick={() => handleToggleHomepage(image.id)}
                                        title={image.isHomepage ? 'Remove from homepage' : 'Add to homepage'}
                                    >
                                        <StarIcon />
                                    </button>
                                    <button
                                        className="gallery-action-btn delete"
                                        onClick={() => handleDelete(image.id)}
                                        title="Delete"
                                    >
                                        <TrashIcon />
                                    </button>
                                </div>
                            )}

                            <div className="gallery-item-overlay">
                                {image.title && <div className="gallery-item-title">{image.title}</div>}
                                {image.category && <div className="gallery-item-category">{image.category}</div>}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Empty State */}
            {!loading && filteredImages.length === 0 && (
                <div className="gallery-empty">
                    <div className="gallery-empty-icon">📷</div>
                    <h3>No photos found</h3>
                    <p>
                        {selectedCategory === 'All'
                            ? 'Start capturing moments by uploading photos.'
                            : `No photos in ${selectedCategory} category yet.`}
                    </p>
                    {isAdminOrAno && (
                        <button className="upload-btn" onClick={() => setShowUploadModal(true)}>
                            <PlusIcon />
                            Upload First Photo
                        </button>
                    )}
                </div>
            )}

            {/* Lightbox */}
            {lightboxImage && (
                <div className="lightbox" onClick={() => setLightboxImage(null)}>
                    <button className="lightbox-close">
                        <CloseIcon />
                    </button>

                    <button
                        className="lightbox-nav prev"
                        onClick={e => { e.stopPropagation(); navigateLightbox('prev'); }}
                    >
                        <ChevronLeftIcon />
                    </button>

                    <div className="lightbox-content" onClick={e => e.stopPropagation()}>
                        <img
                            src={lightboxImage.imagePath}
                            alt={lightboxImage.title || 'Gallery image'}
                            className="lightbox-image"
                        />
                        <div className="lightbox-info">
                            {lightboxImage.title && (
                                <div className="lightbox-title">{lightboxImage.title}</div>
                            )}
                            {lightboxImage.description && (
                                <div className="lightbox-description">{lightboxImage.description}</div>
                            )}
                        </div>
                    </div>

                    <button
                        className="lightbox-nav next"
                        onClick={e => { e.stopPropagation(); navigateLightbox('next'); }}
                    >
                        <ChevronRightIcon />
                    </button>
                </div>
            )}

            {/* Upload Modal */}
            {showUploadModal && (
                <UploadModal
                    categories={categories.filter(c => c !== 'All')}
                    onClose={() => setShowUploadModal(false)}
                    onUpload={() => {
                        setShowUploadModal(false);
                        loadGallery();
                    }}
                />
            )}
        </div>
    );
}

// Upload Modal Component
interface UploadModalProps {
    categories: string[];
    onClose: () => void;
    onUpload: () => void;
}

function UploadModal({ categories, onClose, onUpload }: UploadModalProps) {
    const [formData, setFormData] = useState<CreateGalleryImageRequest>({
        title: '',
        description: '',
        imagePath: '',
        category: categories[0] || 'Events',
        isHomepage: false,
    });
    const [preview, setPreview] = useState<string | null>(null);
    const [dragActive, setDragActive] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleFile = (file: File) => {
        if (!file.type.startsWith('image/')) {
            alert('Please select an image file');
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            setPreview(reader.result as string);
            // In a real app, you would upload to server and get the URL
            setFormData({ ...formData, imagePath: reader.result as string });
        };
        reader.readAsDataURL(file);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.imagePath) {
            alert('Please select an image');
            return;
        }

        setSubmitting(true);
        try {
            await galleryService.createImage(formData);
            onUpload();
        } catch (error) {
            console.error('Failed to upload image:', error);
            alert('Failed to upload image. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="upload-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Upload Photo</h2>
                    <button className="modal-close" onClick={onClose}>
                        <CloseIcon />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        {/* Drop Zone */}
                        <div
                            className={`upload-zone ${dragActive ? 'active' : ''}`}
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                            onClick={() => document.getElementById('file-input')?.click()}
                        >
                            <input
                                type="file"
                                id="file-input"
                                accept="image/*"
                                style={{ display: 'none' }}
                                onChange={e => e.target.files && handleFile(e.target.files[0])}
                            />

                            {preview ? (
                                <div className="upload-preview">
                                    <img src={preview} alt="Preview" />
                                    <button
                                        type="button"
                                        className="preview-remove"
                                        onClick={e => {
                                            e.stopPropagation();
                                            setPreview(null);
                                            setFormData({ ...formData, imagePath: '' });
                                        }}
                                    >
                                        <CloseIcon />
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="upload-icon">
                                        <UploadIcon />
                                    </div>
                                    <h3>Drag & drop or click to upload</h3>
                                    <p>Supports: JPG, PNG, GIF (max 5MB)</p>
                                </>
                            )}
                        </div>

                        {/* Form Fields */}
                        <div className="form-group">
                            <label>Title</label>
                            <input
                                type="text"
                                value={formData.title || ''}
                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                                placeholder="Enter photo title"
                            />
                        </div>

                        <div className="form-group">
                            <label>Category</label>
                            <select
                                value={formData.category || ''}
                                onChange={e => setFormData({ ...formData, category: e.target.value })}
                            >
                                {categories.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Description</label>
                            <textarea
                                value={formData.description || ''}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Add a description..."
                                rows={3}
                            />
                        </div>

                        <div className="checkbox-group">
                            <input
                                type="checkbox"
                                id="isHomepage"
                                checked={formData.isHomepage}
                                onChange={e => setFormData({ ...formData, isHomepage: e.target.checked })}
                            />
                            <label htmlFor="isHomepage">
                                Show on homepage slider
                            </label>
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn-cancel" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-submit" disabled={submitting || !formData.imagePath}>
                            {submitting ? 'Uploading...' : 'Upload Photo'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default GalleryPage;
