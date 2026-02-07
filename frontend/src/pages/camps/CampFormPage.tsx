import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    fetchCampById,
    createCamp,
    updateCamp,
    clearCampsError,
    clearSuccessMessage,
} from '../../store/slices/campsSlice';
import {
    CampTypes,
    CreateCampRequest,
    EligibilityRules,
} from '../../types';
import './CampFormPage.css';

const CampFormPage: React.FC = () => {
    const { campId } = useParams<{ campId: string }>();
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const isEditMode = Boolean(campId);

    const { selectedCamp, isLoading, isSubmitting, error, successMessage } = useAppSelector(
        (state) => state.camps
    );

    // Form state
    const [formData, setFormData] = useState<CreateCampRequest>({
        name: '',
        type: 'ATC',
        description: '',
        location: '',
        startDate: '',
        endDate: '',
        registrationStart: '',
        registrationEnd: '',
        maxParticipants: undefined,
        eligibilityRules: {
            minAttendancePerc: 75,
            eligibleWings: [],
            kitRequirements: [],
        },
    });

    const [kitInput, setKitInput] = useState('');
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});

    // Load camp data if editing
    useEffect(() => {
        if (isEditMode && campId) {
            dispatch(fetchCampById(campId));
        }
    }, [campId, isEditMode, dispatch]);

    // Populate form with existing camp data
    useEffect(() => {
        if (isEditMode && selectedCamp) {
            setFormData({
                name: selectedCamp.name,
                type: selectedCamp.type,
                description: selectedCamp.description || '',
                location: selectedCamp.location || '',
                startDate: selectedCamp.startDate.split('T')[0],
                endDate: selectedCamp.endDate.split('T')[0],
                registrationStart: selectedCamp.registrationStart?.split('T')[0] || '',
                registrationEnd: selectedCamp.registrationEnd?.split('T')[0] || '',
                maxParticipants: selectedCamp.maxParticipants,
                eligibilityRules: selectedCamp.eligibilityRules || {
                    minAttendancePerc: 75,
                    eligibleWings: [],
                    kitRequirements: [],
                },
            });
        }
    }, [selectedCamp, isEditMode]);

    // Auto-clear messages
    useEffect(() => {
        if (successMessage) {
            const timer = setTimeout(() => {
                dispatch(clearSuccessMessage());
                navigate('/camps');
            }, 2000);
            return () => clearTimeout(timer);
        }
    }, [successMessage, dispatch, navigate]);

    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => {
                dispatch(clearCampsError());
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [error, dispatch]);

    // Handle input changes
    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const { name, value, type } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: type === 'number' ? (value ? parseInt(value) : undefined) : value,
        }));

        // Clear error for this field
        if (formErrors[name]) {
            setFormErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    // Handle eligibility rules changes
    const handleEligibilityChange = (field: keyof EligibilityRules, value: any) => {
        setFormData(prev => ({
            ...prev,
            eligibilityRules: {
                ...prev.eligibilityRules,
                [field]: value,
            },
        }));
    };

    // Handle wing selection toggle
    const handleWingToggle = (wing: string) => {
        const currentWings = formData.eligibilityRules?.eligibleWings || [];
        const newWings = currentWings.includes(wing)
            ? currentWings.filter(w => w !== wing)
            : [...currentWings, wing];
        handleEligibilityChange('eligibleWings', newWings);
    };

    // Handle adding kit requirement
    const handleAddKit = () => {
        if (kitInput.trim()) {
            const currentKits = formData.eligibilityRules?.kitRequirements || [];
            if (!currentKits.includes(kitInput.trim())) {
                handleEligibilityChange('kitRequirements', [...currentKits, kitInput.trim()]);
            }
            setKitInput('');
        }
    };

    // Handle removing kit requirement
    const handleRemoveKit = (kit: string) => {
        const currentKits = formData.eligibilityRules?.kitRequirements || [];
        handleEligibilityChange(
            'kitRequirements',
            currentKits.filter(k => k !== kit)
        );
    };

    // Validate form
    const validateForm = (): boolean => {
        const errors: Record<string, string> = {};

        if (!formData.name.trim()) {
            errors.name = 'Camp name is required';
        }

        if (!formData.type) {
            errors.type = 'Camp type is required';
        }

        if (!formData.startDate) {
            errors.startDate = 'Start date is required';
        }

        if (!formData.endDate) {
            errors.endDate = 'End date is required';
        }

        if (formData.startDate && formData.endDate) {
            if (new Date(formData.startDate) >= new Date(formData.endDate)) {
                errors.endDate = 'End date must be after start date';
            }
        }

        if (formData.registrationStart && formData.registrationEnd) {
            if (new Date(formData.registrationStart) >= new Date(formData.registrationEnd)) {
                errors.registrationEnd = 'Registration end must be after start';
            }
        }

        if (formData.registrationEnd && formData.startDate) {
            if (new Date(formData.registrationEnd) > new Date(formData.startDate)) {
                errors.registrationEnd = 'Registration must end before camp starts';
            }
        }

        if (formData.maxParticipants !== undefined && formData.maxParticipants < 1) {
            errors.maxParticipants = 'Must be at least 1';
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    // Handle form submission
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        // Clean up the data
        const submitData: CreateCampRequest = {
            ...formData,
            registrationStart: formData.registrationStart || undefined,
            registrationEnd: formData.registrationEnd || undefined,
            description: formData.description || undefined,
            location: formData.location || undefined,
        };

        if (isEditMode && campId) {
            await dispatch(updateCamp({ campId, data: submitData }));
        } else {
            await dispatch(createCamp(submitData));
        }
    };

    const wings = ['ARMY', 'NAVY', 'AIR'];

    if (isLoading && isEditMode) {
        return (
            <div className="camp-form-loading">
                <div className="loading-spinner"></div>
                <p>Loading camp data...</p>
            </div>
        );
    }

    return (
        <div className="camp-form-page">
            {/* Header */}
            <div className="camp-form-header">
                <button onClick={() => navigate('/camps')} className="back-button">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M19 12H5M12 19l-7-7 7-7" />
                    </svg>
                    Back to Camps
                </button>

                <h1>{isEditMode ? 'Edit Camp' : 'Create New Camp'}</h1>
                <p className="form-subtitle">
                    {isEditMode
                        ? 'Update the camp details below'
                        : 'Fill in the details to create a new training camp'}
                </p>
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

            {/* Form */}
            <form onSubmit={handleSubmit} className="camp-form">
                {/* Basic Information */}
                <div className="form-section">
                    <h2>Basic Information</h2>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="name">
                                Camp Name <span className="required">*</span>
                            </label>
                            <input
                                type="text"
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="e.g., Annual Training Camp 2026"
                                className={formErrors.name ? 'error' : ''}
                            />
                            {formErrors.name && <span className="error-text">{formErrors.name}</span>}
                        </div>

                        <div className="form-group">
                            <label htmlFor="type">
                                Camp Type <span className="required">*</span>
                            </label>
                            <select
                                id="type"
                                name="type"
                                value={formData.type}
                                onChange={handleChange}
                                className={formErrors.type ? 'error' : ''}
                            >
                                {CampTypes.map(ct => (
                                    <option key={ct.value} value={ct.value}>
                                        {ct.label}
                                    </option>
                                ))}
                            </select>
                            {formErrors.type && <span className="error-text">{formErrors.type}</span>}
                        </div>
                    </div>

                    <div className="form-group full-width">
                        <label htmlFor="description">Description</label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Brief description of the camp, activities planned, etc."
                            rows={4}
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="location">Location</label>
                            <input
                                type="text"
                                id="location"
                                name="location"
                                value={formData.location}
                                onChange={handleChange}
                                placeholder="e.g., NCC Training Center, Delhi"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="maxParticipants">Max Participants</label>
                            <input
                                type="number"
                                id="maxParticipants"
                                name="maxParticipants"
                                value={formData.maxParticipants || ''}
                                onChange={handleChange}
                                placeholder="Leave empty for unlimited"
                                min="1"
                                className={formErrors.maxParticipants ? 'error' : ''}
                            />
                            {formErrors.maxParticipants && (
                                <span className="error-text">{formErrors.maxParticipants}</span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Dates */}
                <div className="form-section">
                    <h2>Camp Dates</h2>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="startDate">
                                Start Date <span className="required">*</span>
                            </label>
                            <input
                                type="date"
                                id="startDate"
                                name="startDate"
                                value={formData.startDate}
                                onChange={handleChange}
                                className={formErrors.startDate ? 'error' : ''}
                            />
                            {formErrors.startDate && (
                                <span className="error-text">{formErrors.startDate}</span>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="endDate">
                                End Date <span className="required">*</span>
                            </label>
                            <input
                                type="date"
                                id="endDate"
                                name="endDate"
                                value={formData.endDate}
                                onChange={handleChange}
                                className={formErrors.endDate ? 'error' : ''}
                            />
                            {formErrors.endDate && (
                                <span className="error-text">{formErrors.endDate}</span>
                            )}
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="registrationStart">Registration Start</label>
                            <input
                                type="date"
                                id="registrationStart"
                                name="registrationStart"
                                value={formData.registrationStart}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="registrationEnd">Registration End</label>
                            <input
                                type="date"
                                id="registrationEnd"
                                name="registrationEnd"
                                value={formData.registrationEnd}
                                onChange={handleChange}
                                className={formErrors.registrationEnd ? 'error' : ''}
                            />
                            {formErrors.registrationEnd && (
                                <span className="error-text">{formErrors.registrationEnd}</span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Eligibility Rules */}
                <div className="form-section">
                    <h2>Eligibility Requirements</h2>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="minAttendance">Minimum Attendance (%)</label>
                            <input
                                type="number"
                                id="minAttendance"
                                value={formData.eligibilityRules?.minAttendancePerc || ''}
                                onChange={(e) =>
                                    handleEligibilityChange(
                                        'minAttendancePerc',
                                        e.target.value ? parseInt(e.target.value) : undefined
                                    )
                                }
                                placeholder="e.g., 75"
                                min="0"
                                max="100"
                            />
                            <span className="help-text">
                                Cadets must meet this attendance to be eligible
                            </span>
                        </div>

                        <div className="form-group">
                            <label>Eligible Wings</label>
                            <div className="wing-toggles">
                                {wings.map(wing => (
                                    <button
                                        key={wing}
                                        type="button"
                                        className={`wing-toggle ${formData.eligibilityRules?.eligibleWings?.includes(wing)
                                                ? 'active'
                                                : ''
                                            }`}
                                        onClick={() => handleWingToggle(wing)}
                                    >
                                        {wing}
                                    </button>
                                ))}
                            </div>
                            <span className="help-text">
                                Leave empty to allow all wings
                            </span>
                        </div>
                    </div>

                    <div className="form-group full-width">
                        <label>Kit Requirements</label>
                        <div className="kit-input-row">
                            <input
                                type="text"
                                value={kitInput}
                                onChange={(e) => setKitInput(e.target.value)}
                                placeholder="e.g., Full NCC uniform, water bottle"
                                onKeyPress={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleAddKit();
                                    }
                                }}
                            />
                            <button type="button" className="add-kit-btn" onClick={handleAddKit}>
                                Add
                            </button>
                        </div>
                        {formData.eligibilityRules?.kitRequirements &&
                            formData.eligibilityRules.kitRequirements.length > 0 && (
                                <div className="kit-tags">
                                    {formData.eligibilityRules.kitRequirements.map((kit, idx) => (
                                        <div key={idx} className="kit-tag">
                                            <span>{kit}</span>
                                            <button type="button" onClick={() => handleRemoveKit(kit)}>
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <path d="M18 6L6 18M6 6l12 12" />
                                                </svg>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                    </div>
                </div>

                {/* Actions */}
                <div className="form-actions">
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => navigate('/camps')}
                    >
                        Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                        {isSubmitting ? (
                            <>
                                <span className="btn-spinner"></span>
                                {isEditMode ? 'Updating...' : 'Creating...'}
                            </>
                        ) : (
                            <>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                    <path d="M22 4L12 14.01l-3-3" />
                                </svg>
                                {isEditMode ? 'Update Camp' : 'Create Camp'}
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CampFormPage;
