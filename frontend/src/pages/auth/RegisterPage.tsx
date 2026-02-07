import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    Shield,
    Eye,
    EyeOff,
    Loader2,
    User,
    Lock,
    Mail,
    Phone,
    ChevronRight,
    ChevronLeft,
    CheckCircle2,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setLoading, setError, clearError, setCredentials } from '../../store/slices/authSlice';
import { authService } from '../../services/auth.service';
import { UserRole, RoleDisplayNames } from '../../types';

type Step = 'details' | 'credentials' | 'otp';

export default function RegisterPage() {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { isLoading, error } = useAppSelector((state) => state.auth);

    const [step, setStep] = useState<Step>('details');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        regimentalNumber: '',
        email: '',
        phone: '',
        role: UserRole.JUNIOR_CADET,
        password: '',
        confirmPassword: '',
    });

    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [resendTimer, setResendTimer] = useState(0);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (error) dispatch(clearError());
    };

    const handleOtpChange = (index: number, value: string) => {
        if (value.length > 1) value = value[0];
        if (!/^\d*$/.test(value)) return;

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        // Auto-focus next input
        if (value && index < 5) {
            const nextInput = document.getElementById(`otp-${index + 1}`);
            nextInput?.focus();
        }
    };

    const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            const prevInput = document.getElementById(`otp-${index - 1}`);
            prevInput?.focus();
        }
    };

    const validateStep = (): boolean => {
        if (step === 'details') {
            if (!formData.firstName || !formData.lastName || !formData.regimentalNumber) {
                dispatch(setError('Please fill in all required fields'));
                return false;
            }
            // Validate regimental number format
            // Format: [STATE][YEAR][DIVISION][NUMBER] or [STATE]/[YEAR]/[DIVISION]/[NUMBER]/[NUMBER]
            // State: 2 letters (AP, TS, KA, etc.)
            // Year: 2021-2039
            // Division: SDA, SDW, JDA, JWA (cadets) or ANO (officers)
            // Number: digits
            const regNumPattern = /^[A-Z]{2}\/?(?:20(?:2[1-9]|3[0-9]))\/?(?:SDA|SDW|JDA|JWA|ANO)\/?[0-9]{1,6}(?:\/[0-9]{1,6})?$/i;
            if (!regNumPattern.test(formData.regimentalNumber)) {
                dispatch(setError('Invalid regimental number format. Use: AP2021SDA500269 or AP/2021/SDA/500/269'));
                return false;
            }
            if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) {
                dispatch(setError('Please enter a valid email address'));
                return false;
            }
        }
        if (step === 'credentials') {
            if (formData.password.length < 8) {
                dispatch(setError('Password must be at least 8 characters'));
                return false;
            }
            if (formData.password !== formData.confirmPassword) {
                dispatch(setError('Passwords do not match'));
                return false;
            }
        }
        return true;
    };

    const handleNextStep = () => {
        if (validateStep()) {
            dispatch(clearError());
            if (step === 'details') setStep('credentials');
        }
    };

    const handlePrevStep = () => {
        dispatch(clearError());
        if (step === 'credentials') setStep('details');
    };

    const handleRegister = async () => {
        if (!validateStep()) return;

        dispatch(setLoading(true));
        try {
            const { confirmPassword, ...registerData } = formData;
            const response = await authService.register(registerData);

            // Registration returns user + tokens - log in directly
            if (response.accessToken && response.user) {
                dispatch(setCredentials({
                    user: response.user,
                    accessToken: response.accessToken,
                    refreshToken: response.refreshToken,
                }));
                navigate('/dashboard');
            } else {
                // Fallback - redirect to login
                navigate('/login', {
                    state: { message: 'Registration successful! Please login.' },
                });
            }
        } catch (err: unknown) {
            const error = err as { message?: string };
            dispatch(setError(error.message || 'Registration failed'));
        } finally {
            dispatch(setLoading(false));
        }
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        const otpCode = otp.join('');
        if (otpCode.length !== 6) {
            dispatch(setError('Please enter a valid 6-digit code'));
            return;
        }

        dispatch(setLoading(true));
        try {
            const response = await authService.verifyOtp({
                regimentalNumber: formData.regimentalNumber,
                otp: otpCode,
            });
            // Login success (tokens received)
            dispatch(clearError());
            // Navigate to dashboard or show success
            navigate('/login', {
                state: { message: 'Verification successful! Please login.' },
            });
        } catch (err: unknown) {
            const error = err as { message?: string };
            dispatch(setError(error.message || 'Verification failed'));
        } finally {
            dispatch(setLoading(false));
        }
    };

    const handleResendOtp = async () => {
        if (resendTimer > 0) return;

        try {
            await authService.resendOtp(formData.regimentalNumber);
            setResendTimer(60);
        } catch (err) {
            dispatch(setError('Failed to resend OTP'));
        }
    };

    // Timer effect
    useEffect(() => {
        if (resendTimer > 0) {
            const timer = setInterval(() => setResendTimer(t => t - 1), 1000);
            return () => clearInterval(timer);
        }
    }, [resendTimer]);

    const steps = [
        { id: 'details', label: 'Personal Details' },
        { id: 'credentials', label: 'Credentials' },
        { id: 'otp', label: 'Verification' },
    ];

    return (
        <div className="min-h-screen flex">
            {/* Left Panel */}
            <div className="hidden lg:flex lg:w-1/2 gradient-hero items-center justify-center p-12">
                <div className="max-w-md text-white animate-slide-up">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                            <Shield className="w-10 h-10" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold">NCC Digital</h1>
                            <p className="text-white/80 text-sm">Management System</p>
                        </div>
                    </div>

                    <h2 className="text-4xl font-bold mb-4">Join the Corps</h2>
                    <p className="text-white/90 text-lg mb-8">
                        Register with your regimental number to access your digital
                        cadet profile, attendance records, and more.
                    </p>

                    <div className="space-y-4">
                        {['Digital Profile', 'Track Attendance', 'Camp Management', 'Instant Updates'].map(
                            (feature) => (
                                <div
                                    key={feature}
                                    className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-lg p-3"
                                >
                                    <CheckCircle2 className="w-5 h-5 text-green-300" />
                                    <span>{feature}</span>
                                </div>
                            )
                        )}
                    </div>
                </div>
            </div>

            {/* Right Panel */}
            <div className="flex-1 flex items-center justify-center p-8 bg-[hsl(var(--color-background))]">
                <div className="w-full max-w-md animate-fade-in">
                    {/* Mobile Logo */}
                    <div className="lg:hidden flex items-center gap-3 mb-6 justify-center">
                        <div className="w-12 h-12 gradient-primary rounded-xl flex items-center justify-center">
                            <Shield className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold">NCC Digital</h1>
                            <p className="text-[hsl(var(--color-muted-foreground))] text-xs">
                                Management System
                            </p>
                        </div>
                    </div>

                    {/* Progress Steps */}
                    <div className="flex items-center justify-center gap-2 mb-8">
                        {steps.map((s, index) => (
                            <div key={s.id} className="flex items-center">
                                <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${steps.findIndex((st) => st.id === step) >= index
                                        ? 'bg-[hsl(var(--color-primary))] text-white'
                                        : 'bg-[hsl(var(--color-muted))] text-[hsl(var(--color-muted-foreground))]'
                                        }`}
                                >
                                    {index + 1}
                                </div>
                                {index < steps.length - 1 && (
                                    <div
                                        className={`w-8 h-0.5 mx-1 ${steps.findIndex((st) => st.id === step) > index
                                            ? 'bg-[hsl(var(--color-primary))]'
                                            : 'bg-[hsl(var(--color-muted))]'
                                            }`}
                                    />
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="text-center mb-6">
                        <h2 className="text-2xl font-bold">
                            {step === 'details' && 'Personal Details'}
                            {step === 'credentials' && 'Create Credentials'}
                        </h2>
                        <p className="text-[hsl(var(--color-muted-foreground))] mt-1 text-sm">
                            {step === 'details' && 'Enter your NCC information'}
                            {step === 'credentials' && 'Set up your secure password'}
                        </p>
                    </div>

                    {/* Error Alert */}
                    {error && (
                        <div className="mb-4 p-3 bg-[hsl(var(--color-error)/0.1)] border border-[hsl(var(--color-error)/0.3)] rounded-lg">
                            <p className="text-[hsl(var(--color-error))] text-sm">{error}</p>
                        </div>
                    )}

                    {/* Step 1: Personal Details */}
                    {step === 'details' && (
                        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleNextStep(); }}>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="firstName" className="label">First Name *</label>
                                    <input
                                        id="firstName"
                                        type="text"
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                        placeholder="First name"
                                        className="input"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="lastName" className="label">Last Name *</label>
                                    <input
                                        id="lastName"
                                        type="text"
                                        name="lastName"
                                        value={formData.lastName}
                                        onChange={handleChange}
                                        placeholder="Last name"
                                        className="input"
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="regimentalNumber" className="label">
                                    Regimental Number *
                                </label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[hsl(var(--color-muted-foreground))]" />
                                    <input
                                        id="regimentalNumber"
                                        type="text"
                                        name="regimentalNumber"
                                        value={formData.regimentalNumber}
                                        onChange={handleChange}
                                        placeholder="e.g., AP2021SDA500269 or AP/2021/SDA/500/269"
                                        className="input"
                                        style={{ paddingLeft: '3rem' }}
                                    />
                                </div>
                                <p className="text-xs text-[hsl(var(--color-muted-foreground))] mt-1">
                                    Format: STATE + YEAR + DIVISION (SDA/SDW/JDA/JWA/ANO) + NUMBER
                                </p>
                            </div>

                            <div>
                                <label htmlFor="email" className="label">Email Address *</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[hsl(var(--color-muted-foreground))]" />
                                    <input
                                        id="email"
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="your.email@example.com"
                                        className="input"
                                        style={{ paddingLeft: '3rem' }}
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="phone" className="label">Phone Number</label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[hsl(var(--color-muted-foreground))]" />
                                    <input
                                        id="phone"
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="+91 XXXXX XXXXX"
                                        className="input"
                                        style={{ paddingLeft: '3rem' }}
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="role" className="label">Role *</label>
                                <select
                                    id="role"
                                    name="role"
                                    value={formData.role}
                                    onChange={handleChange}
                                    className="input"
                                >
                                    {Object.entries(RoleDisplayNames)
                                        .filter(([key]) => key !== UserRole.SUPER_ADMIN)
                                        .map(([value, label]) => (
                                            <option key={value} value={value}>
                                                {label}
                                            </option>
                                        ))}
                                </select>
                            </div>

                            <button type="submit" className="btn btn-primary w-full py-3">
                                Continue
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </form>
                    )}

                    {/* Step 2: Credentials */}
                    {step === 'credentials' && (
                        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleRegister(); }}>
                            <div>
                                <label htmlFor="password" className="label">Password *</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[hsl(var(--color-muted-foreground))]" />
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="Min 8 characters"
                                        className="input"
                                        style={{ paddingLeft: '3rem', paddingRight: '3rem' }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2"
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label htmlFor="confirmPassword" className="label">
                                    Confirm Password *
                                </label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[hsl(var(--color-muted-foreground))]" />
                                    <input
                                        id="confirmPassword"
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        placeholder="Re-enter password"
                                        className="input"
                                        style={{ paddingLeft: '3rem', paddingRight: '3rem' }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2"
                                    >
                                        {showConfirmPassword ? (
                                            <EyeOff className="w-5 h-5" />
                                        ) : (
                                            <Eye className="w-5 h-5" />
                                        )}
                                    </button>
                                </div>
                            </div>

                            <div className="bg-[hsl(var(--color-muted))] rounded-lg p-4 text-sm">
                                <p className="font-medium mb-2">Password requirements:</p>
                                <ul className="space-y-1 text-[hsl(var(--color-muted-foreground))]">
                                    <li className={formData.password.length >= 8 ? 'text-green-600' : ''}>
                                        ✓ At least 8 characters
                                    </li>
                                    <li className={/[A-Z]/.test(formData.password) ? 'text-green-600' : ''}>
                                        ✓ One uppercase letter
                                    </li>
                                    <li className={/[0-9]/.test(formData.password) ? 'text-green-600' : ''}>
                                        ✓ One number
                                    </li>
                                </ul>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={handlePrevStep}
                                    className="btn btn-outline flex-1 py-3"
                                >
                                    <ChevronLeft className="w-5 h-5" />
                                    Back
                                </button>
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="btn btn-primary flex-1 py-3"
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Registering...
                                        </>
                                    ) : (
                                        'Register'
                                    )}
                                </button>
                            </div>
                        </form>
                    )}

                    {/* Step 3: OTP Verification */}
                    {step === 'otp' && (
                        <div className="animate-fade-in text-center">
                            <div className="mb-6">
                                <div className="w-16 h-16 bg-[hsl(var(--color-primary)/0.1)] rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Mail className="w-8 h-8 text-[hsl(var(--color-primary))]" />
                                </div>
                                <h3 className="text-xl font-bold">Verify your Email</h3>
                                <p className="text-[hsl(var(--color-muted-foreground))] mt-2 text-sm">
                                    We sent a code to <span className="text-[hsl(var(--color-foreground))] font-medium">{formData.email}</span>
                                </p>
                            </div>

                            <form onSubmit={handleVerifyOtp}>
                                <div className="flex justify-center gap-2 mb-8">
                                    {otp.map((digit, index) => (
                                        <input
                                            key={index}
                                            id={`otp-${index}`}
                                            type="text"
                                            maxLength={1}
                                            value={digit}
                                            onChange={(e) => handleOtpChange(index, e.target.value)}
                                            onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                            className="w-12 h-12 text-center text-xl font-bold border border-[hsl(var(--color-border))] rounded-lg focus:border-[hsl(var(--color-primary))] focus:ring-2 focus:ring-[hsl(var(--color-primary)/0.2)] outline-none transition-all bg-[hsl(var(--color-background))]"
                                        />
                                    ))}
                                </div>

                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="btn btn-primary w-full py-3 mb-4"
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Verifying...
                                        </>
                                    ) : (
                                        'Verify Account'
                                    )}
                                </button>

                                <div className="text-sm text-[hsl(var(--color-muted-foreground))]">
                                    Didn't receive code?{' '}
                                    <button
                                        type="button"
                                        onClick={handleResendOtp}
                                        disabled={resendTimer > 0}
                                        className="text-[hsl(var(--color-primary))] font-medium hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend Code'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}



                    {/* Login Link */}
                    <p className="text-center mt-6 text-[hsl(var(--color-muted-foreground))]">
                        Already have an account?{' '}
                        <Link
                            to="/login"
                            className="text-[hsl(var(--color-primary))] font-medium hover:underline"
                        >
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
