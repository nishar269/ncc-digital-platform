import { Shield, Loader2, Eye, EyeOff, ArrowRight, Lock, Mail } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setCredentials, setLoading } from '../../store/slices/authSlice';
import { apiClient, setStoredToken } from '../../services/api.service';
import { User } from '../../types';
import { publicService, PublicStats } from '../../services/public.service';
import { toast } from 'react-hot-toast';

export default function LoginPage() {
    const [stats, setStats] = useState<PublicStats | null>(null);
    const [statsLoading, setStatsLoading] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { isAuthenticated, isLoading } = useAppSelector((state) => state.auth);

    // Redirect if already authenticated
    useEffect(() => {
        if (isAuthenticated) {
            navigate('/dashboard', { replace: true });
        }
    }, [isAuthenticated, navigate]);

    useEffect(() => {
        const loadStats = async () => {
            try {
                const data = await publicService.getStats();
                setStats(data);
            } catch (error) {
                console.error('Failed to load public stats:', error);
            } finally {
                setStatsLoading(false);
            }
        };
        loadStats();
    }, []);

    const validate = () => {
        const newErrors: { email?: string; password?: string } = {};
        if (!formData.email.trim()) newErrors.email = 'Email is required';
        if (!formData.password) newErrors.password = 'Password is required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        dispatch(setLoading(true));
        try {
            const response = await apiClient.post<{ user: User; token: string }>('/auth/login', {
                email: formData.email,
                password: formData.password,
            });

            setStoredToken(response.token);
            dispatch(setCredentials({ user: response.user }));
            toast.success('Welcome back!');
            navigate('/dashboard', { replace: true });
        } catch (error: any) {
            toast.error(error.message || 'Invalid email or password');
        } finally {
            dispatch(setLoading(false));
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (errors[e.target.name as keyof typeof errors]) {
            setErrors({ ...errors, [e.target.name]: undefined });
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left Panel - Branding */}
            <div className="hidden lg:flex lg:w-1/2 gradient-hero items-center justify-center p-12 relative overflow-hidden">
                {/* Animated background elements */}
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-20 -left-20 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-pulse" />
                    <div className="absolute bottom-10 right-10 w-56 h-56 bg-white/5 rounded-full blur-2xl" style={{ animation: 'pulse 4s ease-in-out infinite' }} />
                    <div className="absolute top-1/2 left-1/4 w-40 h-40 bg-white/5 rounded-full blur-2xl" style={{ animation: 'pulse 6s ease-in-out infinite 1s' }} />
                </div>

                <div className="max-w-md text-white animate-slide-up relative z-10">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/20 shadow-xl">
                            <Shield className="w-10 h-10" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">NCC Digital</h1>
                            <p className="text-white/80 text-sm">Management System <span className="text-xs opacity-50">v2.1</span></p>
                        </div>
                    </div>

                    <h2 className="text-4xl font-bold mb-4 leading-tight">
                        Unity and<br />Discipline
                    </h2>
                    <p className="text-white/90 text-lg mb-8 leading-relaxed">
                        A comprehensive platform for National Cadet Corps management —
                        streamlining attendance, camps, documents, and communication.
                    </p>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:bg-white/15 transition-colors duration-300">
                            {statsLoading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <p className="text-2xl font-bold">{stats?.totalCadets || '1200+'}</p>
                            )}
                            <p className="text-white/80 text-sm">Active Cadets</p>
                        </div>
                        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:bg-white/15 transition-colors duration-300">
                            {statsLoading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <p className="text-2xl font-bold">{stats?.accessStatus || '24/7'}</p>
                            )}
                            <p className="text-white/80 text-sm">Platform Access</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Panel - Login Form */}
            <div className="flex-1 flex items-center justify-center p-8 bg-[hsl(var(--color-background))]">
                <div className="w-full max-w-md animate-fade-in">
                    {/* Mobile Logo */}
                    <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
                        <div className="w-12 h-12 gradient-primary rounded-xl flex items-center justify-center shadow-lg">
                            <Shield className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-[hsl(var(--color-foreground))]">NCC Digital</h1>
                            <p className="text-[hsl(var(--color-muted-foreground))] text-xs">Management System</p>
                        </div>
                    </div>

                    {/* Form Header */}
                    <div className="text-center mb-8">
                        <h2 className="text-2xl font-bold text-[hsl(var(--color-foreground))]">Welcome Back</h2>
                        <p className="text-[hsl(var(--color-muted-foreground))] mt-2">
                            Sign in to your NCC Digital account
                        </p>
                    </div>

                    {/* Login Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Email Field */}
                        <div>
                            <label htmlFor="login-email" className="label flex items-center gap-2">
                                <Mail className="w-4 h-4 text-[hsl(var(--color-primary))]" />
                                Email Address
                            </label>
                            <div className="relative">
                                <input
                                    id="login-email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className={`input pl-4 pr-4 ${errors.email ? 'border-[hsl(var(--color-error))]' : ''}`}
                                    placeholder="you@example.com"
                                />
                            </div>
                            {errors.email && (
                                <p className="mt-1 text-xs text-[hsl(var(--color-error))]">{errors.email}</p>
                            )}
                        </div>

                        {/* Password Field */}
                        <div>
                            <label htmlFor="login-password" className="label flex items-center gap-2">
                                <Lock className="w-4 h-4 text-[hsl(var(--color-primary))]" />
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    id="login-password"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="current-password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className={`input pl-4 pr-12 ${errors.password ? 'border-[hsl(var(--color-error))]' : ''}`}
                                    placeholder="Enter your password"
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

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex justify-center items-center py-3 px-4 rounded-xl text-sm font-semibold text-white gradient-primary shadow-lg shadow-[hsl(var(--color-primary)/0.3)] hover:shadow-xl hover:shadow-[hsl(var(--color-primary)/0.4)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[hsl(var(--color-primary))] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 group"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                    Signing in...
                                </>
                            ) : (
                                <>
                                    Sign In
                                    <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="my-6 flex items-center">
                        <div className="flex-1 border-t border-[hsl(var(--color-border))]"></div>
                        <span className="px-4 text-xs text-[hsl(var(--color-muted-foreground))]">New to NCC Digital?</span>
                        <div className="flex-1 border-t border-[hsl(var(--color-border))]"></div>
                    </div>

                    {/* Register Link */}
                    <a
                        href="/register"
                        className="w-full flex justify-center items-center py-3 px-4 rounded-xl text-sm font-semibold border border-[hsl(var(--color-border))] text-[hsl(var(--color-foreground))] hover:bg-[hsl(var(--color-muted))] transition-all duration-200"
                    >
                        Create Account
                    </a>

                    {/* Footer */}
                    <div className="mt-8 pt-6 border-t border-[hsl(var(--color-border))] text-center">
                        <p className="text-xs text-[hsl(var(--color-muted-foreground))]">
                            🫡 Jai Hind! National Cadet Corps
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
