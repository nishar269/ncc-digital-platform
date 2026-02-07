import { useState, useEffect } from 'react';
import { medicalService } from '../../services';
import {
    MedicalEmergencyInfo,
    MedicalAlertsResponse,
    BLOOD_GROUPS,
    UpdateMedicalInfoRequest,
    UserRole,
} from '../../types';
import { useAppSelector } from '../../store/hooks';
import './MedicalPage.css';

// Icons
const EditIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
);

const CloseIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
);

const HeartIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
);

const DropletIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 22a7 7 0 0 1-7-7c0-2 1-4 3-6l4-5 4 5c2 2 3 4 3 6a7 7 0 0 1-7 7z" />
    </svg>
);

export function MedicalPage() {
    const { user } = useAppSelector((state) => state.auth);
    const [medicalInfo, setMedicalInfo] = useState<MedicalEmergencyInfo | null>(null);
    const [alerts, setAlerts] = useState<MedicalAlertsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [showEmergencyModal, setShowEmergencyModal] = useState(false);
    const [showMedicalModal, setShowMedicalModal] = useState(false);
    const [showBloodGroupModal, setShowBloodGroupModal] = useState(false);

    const isAdminOrAno = user?.role === UserRole.ANO || user?.role === UserRole.SUPER_ADMIN;

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const info = await medicalService.getMyMedicalInfo();
            setMedicalInfo(info);

            if (isAdminOrAno) {
                const alertsData = await medicalService.getMedicalAlerts();
                setAlerts(alertsData);
            }
        } catch (error) {
            console.error('Failed to load medical info:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateSuccess = () => {
        loadData();
        setShowEmergencyModal(false);
        setShowMedicalModal(false);
        setShowBloodGroupModal(false);
    };

    const getInitials = (firstName?: string, lastName?: string) => {
        return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase() || 'U';
    };

    return (
        <div className="medical-page">
            {/* Header */}
            <div className="medical-header">
                <h1>
                    <HeartIcon /> Medical & Emergency
                </h1>
                <p>Manage your medical information and emergency contacts</p>
            </div>

            {/* Privacy Notice */}
            <div className="privacy-notice">
                <span className="privacy-icon">🔒</span>
                <div className="privacy-content">
                    <h4>Your Information is Protected</h4>
                    <p>Medical information is confidential and only accessible to you and authorized personnel (ANO/Admin) for emergency purposes.</p>
                </div>
            </div>

            {/* Loading State */}
            {loading && (
                <div className="info-grid">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="skeleton-card">
                            <div className="skeleton-header">
                                <div className="skeleton-icon" />
                                <div className="skeleton-title" />
                            </div>
                            {[1, 2, 3].map(j => (
                                <div key={j} className="skeleton-row">
                                    <div className="skeleton-label" />
                                    <div className="skeleton-value" />
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            )}

            {/* Info Cards */}
            {!loading && medicalInfo && (
                <div className="info-grid">
                    {/* Emergency Contact Card */}
                    <div className="info-card">
                        <div className="card-header">
                            <div className="card-header-left">
                                <div className="card-icon emergency">📞</div>
                                <h3>Emergency Contact</h3>
                            </div>
                            <button className="edit-btn" onClick={() => setShowEmergencyModal(true)}>
                                <EditIcon /> Edit
                            </button>
                        </div>
                        <div className="card-body">
                            <div className="info-row">
                                <span className="info-label">Contact Name</span>
                                <span className={`info-value ${!medicalInfo.emergencyName ? 'empty' : ''}`}>
                                    {medicalInfo.emergencyName || 'Not set'}
                                </span>
                            </div>
                            <div className="info-row">
                                <span className="info-label">Relationship</span>
                                <span className={`info-value ${!medicalInfo.emergencyRelation ? 'empty' : ''}`}>
                                    {medicalInfo.emergencyRelation || 'Not set'}
                                </span>
                            </div>
                            <div className="info-row">
                                <span className="info-label">Phone Number</span>
                                <span className={`info-value ${!medicalInfo.emergencyPhone ? 'empty' : ''}`}>
                                    {medicalInfo.emergencyPhone || 'Not set'}
                                </span>
                            </div>
                            <div className="info-row">
                                <span className="info-label">Alternate Phone</span>
                                <span className={`info-value ${!medicalInfo.emergencyPhone2 ? 'empty' : ''}`}>
                                    {medicalInfo.emergencyPhone2 || 'Not set'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Medical Info Card */}
                    <div className="info-card">
                        <div className="card-header">
                            <div className="card-header-left">
                                <div className="card-icon medical">🏥</div>
                                <h3>Medical Information</h3>
                            </div>
                            <button className="edit-btn" onClick={() => setShowMedicalModal(true)}>
                                <EditIcon /> Edit
                            </button>
                        </div>
                        <div className="card-body">
                            <div className="info-row">
                                <span className="info-label">Allergies</span>
                                <span className={`info-value ${!medicalInfo.allergies ? 'empty' : ''}`}>
                                    {medicalInfo.allergies || 'None reported'}
                                </span>
                            </div>
                            <div className="info-row">
                                <span className="info-label">Medical Conditions</span>
                                <span className={`info-value ${!medicalInfo.medicalConditions ? 'empty' : ''}`}>
                                    {medicalInfo.medicalConditions || 'None reported'}
                                </span>
                            </div>
                            <div className="info-row">
                                <span className="info-label">Medications</span>
                                <span className={`info-value ${!medicalInfo.medications ? 'empty' : ''}`}>
                                    {medicalInfo.medications || 'None'}
                                </span>
                            </div>
                            <div className="info-row">
                                <span className="info-label">Doctor Contact</span>
                                <span className={`info-value ${!medicalInfo.doctorContact ? 'empty' : ''}`}>
                                    {medicalInfo.doctorContact || 'Not set'}
                                </span>
                            </div>
                            <div className="info-row">
                                <span className="info-label">Health Insurance</span>
                                <span className={`info-value ${!medicalInfo.healthInsurance ? 'empty' : ''}`}>
                                    {medicalInfo.healthInsurance || 'Not set'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Blood Group Card */}
                    <div className="info-card">
                        <div className="card-header">
                            <div className="card-header-left">
                                <div className="card-icon blood">
                                    <DropletIcon />
                                </div>
                                <h3>Blood Group</h3>
                            </div>
                            <button className="edit-btn" onClick={() => setShowBloodGroupModal(true)}>
                                <EditIcon /> Edit
                            </button>
                        </div>
                        <div className="card-body" style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
                            {medicalInfo.bloodGroup ? (
                                <div className="blood-group-badge">
                                    <DropletIcon /> {medicalInfo.bloodGroup}
                                </div>
                            ) : (
                                <div className="empty-info">
                                    <div className="empty-info-icon">🩸</div>
                                    <p>Blood group not set</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Medical Alerts Section (ANO/Admin only) */}
            {!loading && isAdminOrAno && alerts && alerts.cadetsWithAlerts.length > 0 && (
                <div className="alerts-section">
                    <div className="alerts-header">
                        <h2>
                            ⚠️ Medical Alerts
                            <span className="alert-badge">{alerts.cadetsWithAlerts.length}</span>
                        </h2>
                    </div>
                    <div className="alerts-grid">
                        {alerts.cadetsWithAlerts.map(cadet => (
                            <div key={cadet.userId} className="alert-card">
                                <div className="alert-avatar">
                                    {getInitials(cadet.firstName, cadet.lastName)}
                                </div>
                                <div className="alert-info">
                                    <h4>{cadet.firstName} {cadet.lastName}</h4>
                                    <p>{cadet.regimentalNumber}</p>
                                    <div className="alert-tags">
                                        {cadet.allergies && (
                                            <span className="alert-tag allergy">
                                                Allergies: {cadet.allergies}
                                            </span>
                                        )}
                                        {cadet.medicalConditions && (
                                            <span className="alert-tag condition">
                                                {cadet.medicalConditions}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Emergency Contact Modal */}
            {showEmergencyModal && medicalInfo && (
                <EmergencyContactModal
                    initialData={medicalInfo}
                    onClose={() => setShowEmergencyModal(false)}
                    onSuccess={handleUpdateSuccess}
                />
            )}

            {/* Medical Info Modal */}
            {showMedicalModal && medicalInfo && (
                <MedicalInfoModal
                    initialData={medicalInfo}
                    onClose={() => setShowMedicalModal(false)}
                    onSuccess={handleUpdateSuccess}
                />
            )}

            {/* Blood Group Modal */}
            {showBloodGroupModal && medicalInfo && (
                <BloodGroupModal
                    currentBloodGroup={medicalInfo.bloodGroup}
                    onClose={() => setShowBloodGroupModal(false)}
                    onSuccess={handleUpdateSuccess}
                />
            )}
        </div>
    );
}

// Emergency Contact Modal
interface EmergencyContactModalProps {
    initialData: MedicalEmergencyInfo;
    onClose: () => void;
    onSuccess: () => void;
}

function EmergencyContactModal({ initialData, onClose, onSuccess }: EmergencyContactModalProps) {
    const [formData, setFormData] = useState({
        emergencyName: initialData.emergencyName || '',
        emergencyRelation: initialData.emergencyRelation || '',
        emergencyPhone: initialData.emergencyPhone || '',
        emergencyPhone2: initialData.emergencyPhone2 || '',
    });
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await medicalService.updateMyEmergencyContact(formData);
            onSuccess();
        } catch (error) {
            console.error('Failed to update emergency contact:', error);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Edit Emergency Contact</h2>
                    <button className="modal-close" onClick={onClose}>
                        <CloseIcon />
                    </button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        <div className="form-group">
                            <label>Contact Name</label>
                            <input
                                type="text"
                                value={formData.emergencyName}
                                onChange={e => setFormData({ ...formData, emergencyName: e.target.value })}
                                placeholder="e.g., Parent/Guardian name"
                            />
                        </div>
                        <div className="form-group">
                            <label>Relationship</label>
                            <select
                                value={formData.emergencyRelation}
                                onChange={e => setFormData({ ...formData, emergencyRelation: e.target.value })}
                            >
                                <option value="">Select relationship</option>
                                <option value="Father">Father</option>
                                <option value="Mother">Mother</option>
                                <option value="Guardian">Guardian</option>
                                <option value="Spouse">Spouse</option>
                                <option value="Sibling">Sibling</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Phone Number</label>
                            <input
                                type="tel"
                                value={formData.emergencyPhone}
                                onChange={e => setFormData({ ...formData, emergencyPhone: e.target.value })}
                                placeholder="Primary phone number"
                            />
                        </div>
                        <div className="form-group">
                            <label>Alternate Phone</label>
                            <input
                                type="tel"
                                value={formData.emergencyPhone2}
                                onChange={e => setFormData({ ...formData, emergencyPhone2: e.target.value })}
                                placeholder="Backup phone number"
                            />
                        </div>
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn-cancel" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-submit" disabled={submitting}>
                            {submitting ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// Medical Info Modal
interface MedicalInfoModalProps {
    initialData: MedicalEmergencyInfo;
    onClose: () => void;
    onSuccess: () => void;
}

function MedicalInfoModal({ initialData, onClose, onSuccess }: MedicalInfoModalProps) {
    const [formData, setFormData] = useState<UpdateMedicalInfoRequest>({
        allergies: initialData.allergies || '',
        medicalConditions: initialData.medicalConditions || '',
        medications: initialData.medications || '',
        doctorContact: initialData.doctorContact || '',
        healthInsurance: initialData.healthInsurance || '',
    });
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await medicalService.updateMyMedicalInfo(formData);
            onSuccess();
        } catch (error) {
            console.error('Failed to update medical info:', error);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Edit Medical Information</h2>
                    <button className="modal-close" onClick={onClose}>
                        <CloseIcon />
                    </button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        <div className="form-group">
                            <label>Allergies</label>
                            <textarea
                                value={formData.allergies}
                                onChange={e => setFormData({ ...formData, allergies: e.target.value })}
                                placeholder="List any allergies (food, medication, environmental)"
                            />
                        </div>
                        <div className="form-group">
                            <label>Medical Conditions</label>
                            <textarea
                                value={formData.medicalConditions}
                                onChange={e => setFormData({ ...formData, medicalConditions: e.target.value })}
                                placeholder="Any ongoing medical conditions"
                            />
                        </div>
                        <div className="form-group">
                            <label>Current Medications</label>
                            <input
                                type="text"
                                value={formData.medications}
                                onChange={e => setFormData({ ...formData, medications: e.target.value })}
                                placeholder="List current medications"
                            />
                        </div>
                        <div className="form-group">
                            <label>Doctor Contact</label>
                            <input
                                type="text"
                                value={formData.doctorContact}
                                onChange={e => setFormData({ ...formData, doctorContact: e.target.value })}
                                placeholder="Family doctor's name and phone"
                            />
                        </div>
                        <div className="form-group">
                            <label>Health Insurance</label>
                            <input
                                type="text"
                                value={formData.healthInsurance}
                                onChange={e => setFormData({ ...formData, healthInsurance: e.target.value })}
                                placeholder="Insurance provider and policy number"
                            />
                        </div>
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn-cancel" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-submit" disabled={submitting}>
                            {submitting ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// Blood Group Modal
interface BloodGroupModalProps {
    currentBloodGroup?: string;
    onClose: () => void;
    onSuccess: () => void;
}

function BloodGroupModal({ currentBloodGroup, onClose, onSuccess }: BloodGroupModalProps) {
    const [selectedGroup, setSelectedGroup] = useState(currentBloodGroup || '');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (!selectedGroup) return;
        setSubmitting(true);
        try {
            await medicalService.updateMyBloodGroup(selectedGroup);
            onSuccess();
        } catch (error) {
            console.error('Failed to update blood group:', error);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Select Blood Group</h2>
                    <button className="modal-close" onClick={onClose}>
                        <CloseIcon />
                    </button>
                </div>
                <div className="modal-body">
                    <div className="blood-group-grid">
                        {BLOOD_GROUPS.map(group => (
                            <button
                                key={group}
                                type="button"
                                className={`blood-group-btn ${selectedGroup === group ? 'selected' : ''}`}
                                onClick={() => setSelectedGroup(group)}
                            >
                                {group}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="modal-footer">
                    <button type="button" className="btn-cancel" onClick={onClose}>
                        Cancel
                    </button>
                    <button
                        type="button"
                        className="btn-submit"
                        disabled={!selectedGroup || submitting}
                        onClick={handleSubmit}
                    >
                        {submitting ? 'Saving...' : 'Save Blood Group'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default MedicalPage;
