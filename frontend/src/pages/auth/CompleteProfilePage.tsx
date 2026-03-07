import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setCredentials, setLoading } from '../../store/slices/authSlice';
import { apiClient } from '../../services/api.service';
import { User, UserRole } from '../../types';
import { toast } from 'react-hot-toast';
import { Shield, ArrowRight, Loader2, Landmark, Rocket } from 'lucide-react';

interface MetadataItem {
    id: string;
    name: string;
    code: string;
}

export default function CompleteProfilePage() {
    const { user, isLoading } = useAppSelector((state) => state.auth);
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const [units, setUnits] = useState<MetadataItem[]>([]);
    const [colleges, setColleges] = useState<MetadataItem[]>([]);
    
    const [formData, setFormData] = useState({
        regimentalNumber: '',
        unitId: '',
        collegeId: '',
    });

    useEffect(() => {
        const fetchMetadata = async () => {
            try {
                const [unitsData, collegesData] = await Promise.all([
                    apiClient.get<MetadataItem[]>('/metadata/units'),
                    apiClient.get<MetadataItem[]>('/metadata/colleges')
                ]);
                setUnits(unitsData);
                setColleges(collegesData);
            } catch (error) {
                console.error('Failed to fetch metadata:', error);
            }
        };
        fetchMetadata();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!formData.unitId || !formData.collegeId) {
            toast.error('Please select your Unit and College');
            return;
        }

        dispatch(setLoading(true));

        try {
            const isANO = formData.regimentalNumber.toUpperCase().includes('ANO');
            
            const response = await apiClient.post<{ user: User }>('/auth/complete-profile', {
                regimentalNumber: formData.regimentalNumber,
                unitId: formData.unitId,
                collegeId: formData.collegeId,
                role: isANO ? UserRole.ANO : UserRole.JUNIOR_CADET, 
            });

            dispatch(setCredentials({ user: response.user }));
            toast.success('Profile completed successfully!');
            navigate('/dashboard');
        } catch (error: any) {
            toast.error(error.message || 'Failed to complete profile');
        } finally {
            dispatch(setLoading(false));
        }
    };

    return (
        <div className="min-h-screen w-full flex-1 bg-[hsl(var(--color-background))] flex flex-col justify-center items-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md flex flex-col items-center justify-center">
                <div className="flex justify-center w-full">
                    <div className="w-16 h-16 rounded-full bg-[hsl(var(--color-primary)_/_0.1)] flex items-center justify-center mb-4">
                        <Shield className="w-8 h-8 text-[hsl(var(--color-primary))]" />
                    </div>
                </div>
                <h2 className="mt-6 text-center text-3xl font-extrabold text-[hsl(var(--color-foreground))] font-display">
                    Complete Your NCC Profile
                </h2>
                <p className="mt-2 text-center text-sm text-[hsl(var(--color-muted-foreground))]">
                    Just one more step to access the digital platform
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-[hsl(var(--color-card))] py-8 px-4 shadow-xl shadow-black/5 sm:rounded-2xl sm:px-10 border border-[hsl(var(--color-border))] relative overflow-hidden">
                    {/* Glassmorphism accents */}
                    <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-[hsl(var(--color-primary)_/_0.1)] blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-0 -ml-8 -mb-8 w-32 h-32 rounded-full bg-[hsl(var(--color-secondary)_/_0.1)] blur-3xl pointer-events-none" />

                    <form className="space-y-6 relative z-10" onSubmit={handleSubmit}>
                        <div>
                            <label htmlFor="regimentalNumber" className="block text-sm font-medium text-[hsl(var(--color-foreground))] flex items-center gap-2">
                                <Rocket className="w-4 h-4 text-[hsl(var(--color-primary))]" />
                                Regimental Number
                            </label>
                            <div className="mt-1">
                                <input
                                    id="regimentalNumber"
                                    name="regimentalNumber"
                                    type="text"
                                    required
                                    value={formData.regimentalNumber}
                                    onChange={handleChange}
                                    className="input focus:ring-2 focus:ring-[hsl(var(--color-primary)_/_0.5)] transition-shadow duration-200 uppercase"
                                    placeholder="e.g. AP21SDA123456"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-6">
                            <div>
                                <label htmlFor="unitId" className="block text-sm font-medium text-[hsl(var(--color-foreground))] flex items-center gap-2">
                                    <Landmark className="w-4 h-4 text-[hsl(var(--color-primary))]" />
                                    NCC Unit
                                </label>
                                <select
                                    id="unitId"
                                    name="unitId"
                                    required
                                    value={formData.unitId}
                                    onChange={handleChange}
                                    className="input mt-1"
                                >
                                    <option value="">Select Unit</option>
                                    {units.map((unit) => (
                                        <option key={unit.id} value={unit.id}>
                                            {unit.name} ({unit.code})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label htmlFor="collegeId" className="block text-sm font-medium text-[hsl(var(--color-foreground))] flex items-center gap-2">
                                    <Landmark className="w-4 h-4 text-[hsl(var(--color-primary))]" />
                                    College / Institution
                                </label>
                                <select
                                    id="collegeId"
                                    name="collegeId"
                                    required
                                    value={formData.collegeId}
                                    onChange={handleChange}
                                    className="input mt-1"
                                >
                                    <option value="">Select College</option>
                                    {colleges.map((college) => (
                                        <option key={college.id} value={college.id}>
                                            {college.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-[hsl(var(--color-primary))] hover:bg-[hsl(var(--color-primary)_/_0.9)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[hsl(var(--color-primary))] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 group"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                        Saving Profile...
                                    </>
                                ) : (
                                    <>
                                        Complete Registration
                                        <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
