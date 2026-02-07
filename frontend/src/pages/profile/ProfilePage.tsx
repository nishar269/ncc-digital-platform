import React, { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    fetchMyProfile,
    fetchEditsRemaining,
    updateProfile,
    updateCadetProfile,
    acknowledgeConductCode,
} from '../../store/slices/profileSlice';
import {
    UpdateProfileRequest,
    UpdateCadetProfileRequest,
    Wing,
    Gender,
    WingDisplayNames,
} from '../../types';
import './ProfilePage.css';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const ProfilePage: React.FC = () => {
    const dispatch = useAppDispatch();
    const { profile, editsRemaining, isLoading, isUpdating, error } = useAppSelector(
        (state) => state.profile
    );

    const [activeTab, setActiveTab] = useState<'personal' | 'ncc' | 'contact' | 'medical'>('personal');
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<any>({});
    const [showConductModal, setShowConductModal] = useState(false);

    useEffect(() => {
        dispatch(fetchMyProfile());
        dispatch(fetchEditsRemaining());
    }, [dispatch]);

    useEffect(() => {
        if (profile) {
            setFormData({
                // Personal
                firstName: profile.firstName || '',
                lastName: profile.lastName || '',
                dateOfBirth: profile.dateOfBirth?.split('T')[0] || '',
                gender: profile.gender || '',
                bloodGroup: profile.bloodGroup || '',
                phone: profile.phone || '',
                // NCC
                wing: profile.wing || '',
                rank: profile.rank || '',
                // Contact
                permanentAddress: profile.cadetProfile?.permanentAddress || '',
                currentAddress: profile.cadetProfile?.currentAddress || '',
                city: profile.cadetProfile?.city || '',
                state: profile.cadetProfile?.state || '',
                pincode: profile.cadetProfile?.pincode || '',
                emergencyName: profile.cadetProfile?.emergencyName || '',
                emergencyRelation: profile.cadetProfile?.emergencyRelation || '',
                emergencyPhone: profile.cadetProfile?.emergencyPhone || '',
                emergencyPhone2: profile.cadetProfile?.emergencyPhone2 || '',
            });
        }
    }, [profile]);

    const handleInputChange = (field: string, value: string) => {
        setFormData((prev: any) => ({ ...prev, [field]: value }));
    };

    const handleSavePersonal = async () => {
        const data: UpdateProfileRequest = {
            firstName: formData.firstName,
            lastName: formData.lastName,
            dateOfBirth: formData.dateOfBirth || undefined,
            gender: formData.gender || undefined,
            bloodGroup: formData.bloodGroup || undefined,
            phone: formData.phone || undefined,
        };
        await dispatch(updateProfile(data));
        setIsEditing(false);
    };

    const handleSaveNCC = async () => {
        const data: UpdateProfileRequest = {
            wing: formData.wing || undefined,
            rank: formData.rank || undefined,
        };
        await dispatch(updateProfile(data));
        setIsEditing(false);
    };

    const handleSaveContact = async () => {
        const data: UpdateCadetProfileRequest = {
            permanentAddress: formData.permanentAddress || undefined,
            currentAddress: formData.currentAddress || undefined,
            city: formData.city || undefined,
            state: formData.state || undefined,
            pincode: formData.pincode || undefined,
            emergencyName: formData.emergencyName || undefined,
            emergencyRelation: formData.emergencyRelation || undefined,
            emergencyPhone: formData.emergencyPhone || undefined,
            emergencyPhone2: formData.emergencyPhone2 || undefined,
        };
        await dispatch(updateCadetProfile(data));
        setIsEditing(false);
    };

    const handleAcknowledgeConduct = async () => {
        await dispatch(acknowledgeConductCode());
        setShowConductModal(false);
    };

    const canEdit = editsRemaining?.unlimited || (editsRemaining?.remainingEdits ?? 0) > 0;

    if (isLoading && !profile) {
        return (
            <div className="profile-page">
                <div className="profile-loading">
                    <div className="spinner"></div>
                    <p>Loading profile...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="profile-page">
            {/* Header Section */}
            <div className="profile-header">
                <div className="profile-avatar-section">
                    <div className="profile-avatar">
                        {profile?.profileImage ? (
                            <img src={profile.profileImage} alt="Profile" />
                        ) : (
                            <div className="avatar-placeholder">
                                {profile?.firstName?.[0]}{profile?.lastName?.[0]}
                            </div>
                        )}
                        <button className="avatar-edit-btn" aria-label="Change photo">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                <circle cx="12" cy="13" r="4" />
                            </svg>
                        </button>
                    </div>
                    <div className="profile-info">
                        <h1>{profile?.firstName} {profile?.lastName}</h1>
                        <p className="regiment-number">{profile?.regimentalNumber}</p>
                        <div className="profile-badges">
                            <span className={`badge badge-${profile?.role?.toLowerCase()}`}>
                                {profile?.role?.replace('_', ' ')}
                            </span>
                            {profile?.wing && (
                                <span className="badge badge-wing">
                                    {WingDisplayNames[profile.wing as Wing]}
                                </span>
                            )}
                            {profile?.rank && (
                                <span className="badge badge-rank">{profile.rank}</span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="profile-stats">
                    <div className="stat-item">
                        <span className="stat-label">Enrollment Year</span>
                        <span className="stat-value">{profile?.enrollmentYear || 'N/A'}</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-label">Unit</span>
                        <span className="stat-value">{profile?.unit?.name || 'N/A'}</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-label">College</span>
                        <span className="stat-value">{profile?.college?.name || 'N/A'}</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-label">Edits Remaining</span>
                        <span className="stat-value">
                            {editsRemaining?.unlimited ? '∞' : editsRemaining?.remainingEdits ?? '-'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Conduct Acknowledgement Alert */}
            {profile?.cadetProfile && !profile.cadetProfile.conductAcknowledged && (
                <div className="conduct-alert">
                    <div className="alert-content">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10" />
                            <line x1="12" y1="8" x2="12" y2="12" />
                            <line x1="12" y1="16" x2="12.01" y2="16" />
                        </svg>
                        <div>
                            <h4>Code of Conduct Acknowledgement Required</h4>
                            <p>Please acknowledge the NCC Code of Conduct to complete your profile.</p>
                        </div>
                    </div>
                    <button className="btn-acknowledge" onClick={() => setShowConductModal(true)}>
                        Acknowledge Now
                    </button>
                </div>
            )}

            {/* Error Message */}
            {error && (
                <div className="error-banner">
                    <p>{error}</p>
                </div>
            )}

            {/* Tabs */}
            <div className="profile-tabs">
                <button
                    className={`tab ${activeTab === 'personal' ? 'active' : ''}`}
                    onClick={() => { setActiveTab('personal'); setIsEditing(false); }}
                >
                    Personal Info
                </button>
                <button
                    className={`tab ${activeTab === 'ncc' ? 'active' : ''}`}
                    onClick={() => { setActiveTab('ncc'); setIsEditing(false); }}
                >
                    NCC Details
                </button>
                <button
                    className={`tab ${activeTab === 'contact' ? 'active' : ''}`}
                    onClick={() => { setActiveTab('contact'); setIsEditing(false); }}
                >
                    Contact & Emergency
                </button>
                <button
                    className={`tab ${activeTab === 'medical' ? 'active' : ''}`}
                    onClick={() => { setActiveTab('medical'); setIsEditing(false); }}
                >
                    Medical Info
                </button>
            </div>

            {/* Tab Content */}
            <div className="profile-content">
                {activeTab === 'personal' && (
                    <div className="tab-content">
                        <div className="content-header">
                            <h2>Personal Information</h2>
                            {!isEditing && canEdit && (
                                <button className="btn-edit" onClick={() => setIsEditing(true)}>
                                    Edit
                                </button>
                            )}
                        </div>

                        <div className="form-grid">
                            <div className="form-group">
                                <label>First Name</label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={formData.firstName}
                                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                                    />
                                ) : (
                                    <p className="field-value">{profile?.firstName || '-'}</p>
                                )}
                            </div>
                            <div className="form-group">
                                <label>Last Name</label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={formData.lastName}
                                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                                    />
                                ) : (
                                    <p className="field-value">{profile?.lastName || '-'}</p>
                                )}
                            </div>
                            <div className="form-group">
                                <label>Date of Birth</label>
                                {isEditing ? (
                                    <input
                                        type="date"
                                        value={formData.dateOfBirth}
                                        onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                                    />
                                ) : (
                                    <p className="field-value">
                                        {profile?.dateOfBirth
                                            ? new Date(profile.dateOfBirth).toLocaleDateString()
                                            : '-'}
                                    </p>
                                )}
                            </div>
                            <div className="form-group">
                                <label>Gender</label>
                                {isEditing ? (
                                    <select
                                        value={formData.gender}
                                        onChange={(e) => handleInputChange('gender', e.target.value)}
                                    >
                                        <option value="">Select Gender</option>
                                        <option value={Gender.MALE}>Male</option>
                                        <option value={Gender.FEMALE}>Female</option>
                                        <option value={Gender.OTHER}>Other</option>
                                    </select>
                                ) : (
                                    <p className="field-value">{profile?.gender || '-'}</p>
                                )}
                            </div>
                            <div className="form-group">
                                <label>Blood Group</label>
                                {isEditing ? (
                                    <select
                                        value={formData.bloodGroup}
                                        onChange={(e) => handleInputChange('bloodGroup', e.target.value)}
                                    >
                                        <option value="">Select Blood Group</option>
                                        {BLOOD_GROUPS.map((bg) => (
                                            <option key={bg} value={bg}>{bg}</option>
                                        ))}
                                    </select>
                                ) : (
                                    <p className="field-value">{profile?.bloodGroup || '-'}</p>
                                )}
                            </div>
                            <div className="form-group">
                                <label>Phone</label>
                                {isEditing ? (
                                    <input
                                        type="tel"
                                        value={formData.phone}
                                        onChange={(e) => handleInputChange('phone', e.target.value)}
                                    />
                                ) : (
                                    <p className="field-value">{profile?.phone || '-'}</p>
                                )}
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <p className="field-value">{profile?.email || '-'}</p>
                            </div>
                        </div>

                        {isEditing && (
                            <div className="form-actions">
                                <button
                                    className="btn-cancel"
                                    onClick={() => setIsEditing(false)}
                                    disabled={isUpdating}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="btn-save"
                                    onClick={handleSavePersonal}
                                    disabled={isUpdating}
                                >
                                    {isUpdating ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'ncc' && (
                    <div className="tab-content">
                        <div className="content-header">
                            <h2>NCC Details</h2>
                            {!isEditing && canEdit && (
                                <button className="btn-edit" onClick={() => setIsEditing(true)}>
                                    Edit
                                </button>
                            )}
                        </div>

                        <div className="form-grid">
                            <div className="form-group">
                                <label>Regimental Number</label>
                                <p className="field-value">{profile?.regimentalNumber || '-'}</p>
                            </div>
                            <div className="form-group">
                                <label>Wing</label>
                                {isEditing ? (
                                    <select
                                        value={formData.wing}
                                        onChange={(e) => handleInputChange('wing', e.target.value)}
                                    >
                                        <option value="">Select Wing</option>
                                        <option value={Wing.ARMY}>Army</option>
                                        <option value={Wing.NAVY}>Navy</option>
                                        <option value={Wing.AIR}>Air</option>
                                    </select>
                                ) : (
                                    <p className="field-value">
                                        {profile?.wing ? WingDisplayNames[profile.wing as Wing] : '-'}
                                    </p>
                                )}
                            </div>
                            <div className="form-group">
                                <label>Rank</label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={formData.rank}
                                        onChange={(e) => handleInputChange('rank', e.target.value)}
                                        placeholder="e.g., SGT, CSUO, JUO"
                                    />
                                ) : (
                                    <p className="field-value">{profile?.rank || '-'}</p>
                                )}
                            </div>
                            <div className="form-group">
                                <label>Enrollment Year</label>
                                <p className="field-value">{profile?.enrollmentYear || '-'}</p>
                            </div>
                            <div className="form-group">
                                <label>Unit</label>
                                <p className="field-value">{profile?.unit?.name || '-'}</p>
                            </div>
                            <div className="form-group">
                                <label>Battalion</label>
                                <p className="field-value">{profile?.unit?.battalion || '-'}</p>
                            </div>
                            <div className="form-group">
                                <label>College/Institution</label>
                                <p className="field-value">{profile?.college?.name || '-'}</p>
                            </div>
                        </div>

                        {isEditing && (
                            <div className="form-actions">
                                <button
                                    className="btn-cancel"
                                    onClick={() => setIsEditing(false)}
                                    disabled={isUpdating}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="btn-save"
                                    onClick={handleSaveNCC}
                                    disabled={isUpdating}
                                >
                                    {isUpdating ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'contact' && (
                    <div className="tab-content">
                        <div className="content-header">
                            <h2>Contact & Emergency Information</h2>
                            {!isEditing && canEdit && (
                                <button className="btn-edit" onClick={() => setIsEditing(true)}>
                                    Edit
                                </button>
                            )}
                        </div>

                        <h3 className="section-title">Address</h3>
                        <div className="form-grid">
                            <div className="form-group full-width">
                                <label>Permanent Address</label>
                                {isEditing ? (
                                    <textarea
                                        value={formData.permanentAddress}
                                        onChange={(e) => handleInputChange('permanentAddress', e.target.value)}
                                        rows={3}
                                    />
                                ) : (
                                    <p className="field-value">
                                        {profile?.cadetProfile?.permanentAddress || '-'}
                                    </p>
                                )}
                            </div>
                            <div className="form-group full-width">
                                <label>Current Address</label>
                                {isEditing ? (
                                    <textarea
                                        value={formData.currentAddress}
                                        onChange={(e) => handleInputChange('currentAddress', e.target.value)}
                                        rows={3}
                                    />
                                ) : (
                                    <p className="field-value">
                                        {profile?.cadetProfile?.currentAddress || '-'}
                                    </p>
                                )}
                            </div>
                            <div className="form-group">
                                <label>City</label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={formData.city}
                                        onChange={(e) => handleInputChange('city', e.target.value)}
                                    />
                                ) : (
                                    <p className="field-value">{profile?.cadetProfile?.city || '-'}</p>
                                )}
                            </div>
                            <div className="form-group">
                                <label>State</label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={formData.state}
                                        onChange={(e) => handleInputChange('state', e.target.value)}
                                    />
                                ) : (
                                    <p className="field-value">{profile?.cadetProfile?.state || '-'}</p>
                                )}
                            </div>
                            <div className="form-group">
                                <label>Pincode</label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={formData.pincode}
                                        onChange={(e) => handleInputChange('pincode', e.target.value)}
                                        maxLength={6}
                                    />
                                ) : (
                                    <p className="field-value">{profile?.cadetProfile?.pincode || '-'}</p>
                                )}
                            </div>
                        </div>

                        <h3 className="section-title">Emergency Contact</h3>
                        <div className="form-grid">
                            <div className="form-group">
                                <label>Contact Name</label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={formData.emergencyName}
                                        onChange={(e) => handleInputChange('emergencyName', e.target.value)}
                                    />
                                ) : (
                                    <p className="field-value">
                                        {profile?.cadetProfile?.emergencyName || '-'}
                                    </p>
                                )}
                            </div>
                            <div className="form-group">
                                <label>Relation</label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={formData.emergencyRelation}
                                        onChange={(e) => handleInputChange('emergencyRelation', e.target.value)}
                                        placeholder="e.g., Father, Mother"
                                    />
                                ) : (
                                    <p className="field-value">
                                        {profile?.cadetProfile?.emergencyRelation || '-'}
                                    </p>
                                )}
                            </div>
                            <div className="form-group">
                                <label>Primary Phone</label>
                                {isEditing ? (
                                    <input
                                        type="tel"
                                        value={formData.emergencyPhone}
                                        onChange={(e) => handleInputChange('emergencyPhone', e.target.value)}
                                    />
                                ) : (
                                    <p className="field-value">
                                        {profile?.cadetProfile?.emergencyPhone || '-'}
                                    </p>
                                )}
                            </div>
                            <div className="form-group">
                                <label>Secondary Phone</label>
                                {isEditing ? (
                                    <input
                                        type="tel"
                                        value={formData.emergencyPhone2}
                                        onChange={(e) => handleInputChange('emergencyPhone2', e.target.value)}
                                    />
                                ) : (
                                    <p className="field-value">
                                        {profile?.cadetProfile?.emergencyPhone2 || '-'}
                                    </p>
                                )}
                            </div>
                        </div>

                        {isEditing && (
                            <div className="form-actions">
                                <button
                                    className="btn-cancel"
                                    onClick={() => setIsEditing(false)}
                                    disabled={isUpdating}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="btn-save"
                                    onClick={handleSaveContact}
                                    disabled={isUpdating}
                                >
                                    {isUpdating ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'medical' && (
                    <div className="tab-content">
                        <div className="content-header">
                            <h2>Medical Information</h2>
                            <span className="restricted-badge">🔒 Restricted</span>
                        </div>

                        <div className="medical-notice">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10" />
                                <line x1="12" y1="16" x2="12" y2="12" />
                                <line x1="12" y1="8" x2="12.01" y2="8" />
                            </svg>
                            <p>This information is only visible to you and your ANO.</p>
                        </div>

                        <div className="form-grid">
                            <div className="form-group">
                                <label>Blood Group</label>
                                <p className="field-value">{profile?.bloodGroup || '-'}</p>
                            </div>
                            <div className="form-group full-width">
                                <label>Known Allergies</label>
                                <p className="field-value">
                                    {profile?.cadetProfile?.allergies || 'None reported'}
                                </p>
                            </div>
                            <div className="form-group full-width">
                                <label>Medical Conditions</label>
                                <p className="field-value">
                                    {profile?.cadetProfile?.medicalConditions || 'None reported'}
                                </p>
                            </div>
                            <div className="form-group full-width">
                                <label>Current Medications</label>
                                <p className="field-value">
                                    {profile?.cadetProfile?.medications || 'None'}
                                </p>
                            </div>
                            <div className="form-group">
                                <label>Doctor Contact</label>
                                <p className="field-value">
                                    {profile?.cadetProfile?.doctorContact || '-'}
                                </p>
                            </div>
                            <div className="form-group">
                                <label>Health Insurance</label>
                                <p className="field-value">
                                    {profile?.cadetProfile?.healthInsurance || '-'}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Conduct Modal */}
            {showConductModal && (
                <div className="modal-overlay" onClick={() => setShowConductModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h2>NCC Code of Conduct</h2>
                        <div className="conduct-content">
                            <p>As a member of the National Cadet Corps, I solemnly pledge to:</p>
                            <ul>
                                <li>Uphold the honour and dignity of the NCC</li>
                                <li>Maintain discipline at all times</li>
                                <li>Respect my superiors and fellow cadets</li>
                                <li>Follow all NCC rules and regulations</li>
                                <li>Participate actively in all NCC activities</li>
                                <li>Contribute to unity and integrity of India</li>
                                <li>Be a responsible citizen of India</li>
                            </ul>
                            <p className="motto">🫡 "<strong>Unity and Discipline</strong>" - Jai Hind!</p>
                        </div>
                        <div className="modal-actions">
                            <button
                                className="btn-cancel"
                                onClick={() => setShowConductModal(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn-acknowledge"
                                onClick={handleAcknowledgeConduct}
                                disabled={isUpdating}
                            >
                                {isUpdating ? 'Processing...' : 'I Acknowledge & Accept'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProfilePage;
