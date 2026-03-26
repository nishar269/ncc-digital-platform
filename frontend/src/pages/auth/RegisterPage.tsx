import { Shield, CheckCircle2, Loader2, Eye, EyeOff, ArrowRight, Mail, Lock, User as UserIcon } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setCredentials, setLoading } from '../../store/slices/authSlice';
import { apiClient, setStoredToken } from '../../services/api.service';
import { User } from '../../types';
import { toast } from 'react-hot-toast';

interface FormData {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
}

interface FormErrors {
    firstName?: string;
    lastName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
}

export default function RegisterPage() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [formData, setFormData] = useState<FormData>({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        confirmPassword: '',
    });
    const [errors, setErrors] = useState<FormErrors>({});

    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { isAuthenticated, isLoading } = useAppSelector((state) => state.auth);

    // Redirect if already authenticated
    useEffect(() => {
        if (isAuthenticated) {
            navigate('/dashboard', { replace: true });
        }
    }, [isAuthenticated, navigate]);

    const validate = (): boolean => {
        const newErrors: FormErrors = {};

        if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
        if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';

        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Invalid email format';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 8) {
            newErrors.password = 'Password must be at least 8 characters';
        }

        if (!formData.confirmPassword) {
            newErrors.confirmPassword = 'Please confirm your password';
        } else if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        dispatch(setLoading(true));
        try {
            const response = await apiClient.post<{ user: User; token: string }>('/auth/register', {
                firstName: formData.firstName,
                lastName: formData.lastName,
                email: formData.email,
                password: formData.password,
            });

            setStoredToken(response.token);
            dispatch(setCredentials({ user: response.user }));
            toast.success('Account created successfully!');
            navigate('/complete-profile', { replace: true });
        } catch (error: any) {
            toast.error(error.message || 'Registration failed. Please try again.');
        } finally {
            dispatch(setLoading(false));
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (errors[e.target.name as keyof FormErrors]) {
            setErrors({ ...errors, [e.target.name]: undefined });
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left Panel */}
            <div className="hidden lg:flex lg:w-1/2 gradient-hero items-center justify-center p-12 relative overflow-hidden">
                {/* Animated background */}
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-20 -right-20 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-pulse" />
                    <div className="absolute bottom-20 left-10 w-56 h-56 bg-white/5 rounded-full blur-2xl" style={{ animation: 'pulse 5s ease-in-out infinite 0.5s' }} />
                </div>

                <div className="max-w-md text-white animate-slide-up relative z-10">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/20 shadow-xl">
                            <Shield className="w-10 h-10" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">NCC Digital</h1>
                            <p className="text-white/80 text-sm">Management System</p>
                        </div>
                    </div>

                    <h2 className="text-4xl font-bold mb-4 leading-tight">Join the Corps</h2>
                    <p className="text-white/90 text-lg mb-8 leading-relaxed">
                        Register to access your digital cadet profile,
                        attendance records, and more.
                    </p>

                    <div className="space-y-4">
                        {['Digital Profile', 'Track Attendance', 'Camp Management', 'Instant Updates'].map(
                            (feature, idx) => (
                                <div
                                    key={feature}
                                    className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-lg p-3 border border-white/10 hover:bg-white/15 transition-colors duration-300"
                                    style={{ animationDelay: `${idx * 100}ms` }}
                                >
                                    <CheckCircle2 className="w-5 h-5 text-green-300 flex-shrink-0" />
                                    <span className="font-medium">{feature}</span>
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
                        <div className="w-12 h-12 gradient-primary rounded-xl flex items-center justify-center shadow-lg">
                            <Shield className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-[hsl(var(--color-foreground))]">NCC Digital</h1>
                            <p className="text-[hsl(var(--color-muted-foreground))] text-xs">
                                Management System
                            </p>
                        </div>
                    </div>

                    {/* Form Header */}
                    <div className="text-center mb-8">
                        <h2 className="text-2xl font-bold text-[hsl(var(--color-foreground))]">Create Account</h2>
                        <p className="text-[hsl(var(--color-muted-foreground))] mt-2">
                            Join the NCC Digital platform
                        </p>
                    </div>

                    {/* Register Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Name Row */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="register-firstName" className="label flex items-center gap-2">
                                    <UserIcon className="w-4 h-4 text-[hsl(var(--color-primary))]" />
                                    First Name
                                </label>
                                <input
                                    id="register-firstName"
                                    name="firstName"
                                    type="text"
                                    autoComplete="given-name"
                                    value={formData.firstName}
                                    onChange={handleChange}
                                    className={`input ${errors.firstName ? 'border-[hsl(var(--color-error))]' : ''}`}
                                    placeholder="John"
                                />
                                {errors.firstName && (
                                    <p className="mt-1 text-xs text-[hsl(var(--color-error))]">{errors.firstName}</p>
                                )}
                            </div>
                            <div>
                                <label htmlFor="register-lastName" className="label">
                                    Last Name
                                </label>
                                <input
                                    id="register-lastName"
                                    name="lastName"
                                    type="text"
                                    autoComplete="family-name"
                                    value={formData.lastName}
                                    onChange={handleChange}
                                    className={`input ${errors.lastName ? 'border-[hsl(var(--color-error))]' : ''}`}
                                    placeholder="Doe"
                                />
                                {errors.lastName && (
                                    <p className="mt-1 text-xs text-[hsl(var(--color-error))]">{errors.lastName}</p>
                                )}
                            </div>
                        </div>

                        {/* Email Field */}
                        <div>
                            <label htmlFor="register-email" className="label flex items-center gap-2">
                                <Mail className="w-4 h-4 text-[hsl(var(--color-primary))]" />
                                Email Address
                            </label>
                            <input
                                id="register-email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                value={formData.email}
                                onChange={handleChange}
                                className={`input ${errors.email ? 'border-[hsl(var(--color-error))]' : ''}`}
                                placeholder="you@example.com"
                            />
                            {errors.email && (
                                <p className="mt-1 text-xs text-[hsl(var(--color-error))]">{errors.email}</p>
                            )}
                        </div>

                        {/* Password Field */}
                        <div>
                            <label htmlFor="register-password" className="label flex items-center gap-2">
                                <Lock className="w-4 h-4 text-[hsl(var(--color-primary))]" />
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    id="register-password"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="new-password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className={`input pr-12 ${errors.password ? 'border-[hsl(var(--color-error))]' : ''}`}
                                    placeholder="Minimum 8 characters"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[hsl(var(--color-muted-foreground))] hover:text-[hsl(var(--color-foreground))] transition-colors"
                                    tabIndex={-1}
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                            {errors.password && (
                                <p className="mt-1 text-xs text-[hsl(var(--color-error))]">{errors.password}</p>
                            )}
                        </div>

                        {/* Confirm Password Field */}
                        <div>
                            <label htmlFor="register-confirmPassword" className="label flex items-center gap-2">
                                <Lock className="w-4 h-4 text-[hsl(var(--color-primary))]" />
                                Confirm Password
                            </label>
                            <div className="relative">
                                <input
                                    id="register-confirmPassword"
                                    name="confirmPassword"
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    autoComplete="new-password"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    className={`input pr-12 ${errors.confirmPassword ? 'border-[hsl(var(--color-error))]' : ''}`}
                                    placeholder="Re-enter your password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[hsl(var(--color-muted-foreground))] hover:text-[hsl(var(--color-foreground))] transition-colors"
                                    tabIndex={-1}
                                >
                                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                            {errors.confirmPassword && (
                                <p className="mt-1 text-xs text-[hsl(var(--color-error))]">{errors.confirmPassword}</p>
                            )}
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex justify-center items-center py-3 px-4 rounded-xl text-sm font-semibold text-white gradient-primary shadow-lg shadow-[hsl(var(--color-primary)/0.3)] hover:shadow-xl hover:shadow-[hsl(var(--color-primary)/0.4)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[hsl(var(--color-primary))] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 group mt-6"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                    Creating Account...
                                </>
                            ) : (
                                <>
                                    Create Account
                                    <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="my-6 flex items-center">
                        <div className="flex-1 border-t border-[hsl(var(--color-border))]"></div>
                        <span className="px-4 text-xs text-[hsl(var(--color-muted-foreground))]">Already have an account?</span>
                        <div className="flex-1 border-t border-[hsl(var(--color-border))]"></div>
                    </div>

                    {/* Login Link */}
                    <a
                        href="/login"
                        className="w-full flex justify-center items-center py-3 px-4 rounded-xl text-sm font-semibold border border-[hsl(var(--color-border))] text-[hsl(var(--color-foreground))] hover:bg-[hsl(var(--color-muted))] transition-all duration-200"
                    >
                        Sign In Instead
                    </a>

                    {/* Footer */}
                    <div className="mt-6 pt-6 border-t border-[hsl(var(--color-border))] text-center">
                        <p className="text-xs text-[hsl(var(--color-muted-foreground))]">
                            🫡 Jai Hind! National Cadet Corps
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
