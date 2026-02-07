import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, Eye, EyeOff, Loader2, User, Lock } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setCredentials, setLoading, setError } from '../../store/slices/authSlice';
import { authService } from '../../services/auth.service';

export default function LoginPage() {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { isLoading, error } = useAppSelector((state) => state.auth);

    const [formData, setFormData] = useState({
        regimentalNumber: '',
        password: '',
    });
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (error) dispatch(setError(null));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.regimentalNumber || !formData.password) {
            dispatch(setError('Please fill in all fields'));
            return;
        }

        dispatch(setLoading(true));

        try {
            const response = await authService.login(formData);
            dispatch(setCredentials(response));
            navigate('/dashboard');
        } catch (err: unknown) {
            const error = err as { message?: string };
            dispatch(setError(error.message || 'Login failed. Please try again.'));
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left Panel - Branding */}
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

                    <h2 className="text-4xl font-bold mb-4">
                        Unity and Discipline
                    </h2>
                    <p className="text-white/90 text-lg mb-8">
                        A comprehensive platform for National Cadet Corps management -
                        streamlining attendance, camps, documents, and communication.
                    </p>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                            <p className="text-2xl font-bold">100%</p>
                            <p className="text-white/80 text-sm">Digital Records</p>
                        </div>
                        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                            <p className="text-2xl font-bold">24/7</p>
                            <p className="text-white/80 text-sm">Access</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Panel - Login Form */}
            <div className="flex-1 flex items-center justify-center p-8 bg-[hsl(var(--color-background))]">
                <div className="w-full max-w-md animate-fade-in">
                    {/* Mobile Logo */}
                    <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
                        <div className="w-12 h-12 gradient-primary rounded-xl flex items-center justify-center">
                            <Shield className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-[hsl(var(--color-foreground))]">NCC Digital</h1>
                            <p className="text-[hsl(var(--color-muted-foreground))] text-xs">Management System</p>
                        </div>
                    </div>

                    <div className="text-center mb-8">
                        <h2 className="text-2xl font-bold text-[hsl(var(--color-foreground))]">
                            Welcome Back
                        </h2>
                        <p className="text-[hsl(var(--color-muted-foreground))] mt-2">
                            Sign in with your regimental number
                        </p>
                    </div>

                    {/* Error Alert */}
                    {error && (
                        <div className="mb-6 p-4 bg-[hsl(var(--color-error)/0.1)] border border-[hsl(var(--color-error)/0.3)] rounded-lg animate-slide-down">
                            <p className="text-[hsl(var(--color-error))] text-sm">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Regimental Number */}
                        <div>
                            <label htmlFor="regimentalNumber" className="label">
                                Regimental Number
                            </label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[hsl(var(--color-muted-foreground))]" />
                                <input
                                    id="regimentalNumber"
                                    type="text"
                                    name="regimentalNumber"
                                    value={formData.regimentalNumber}
                                    onChange={handleChange}
                                    placeholder="e.g., AP2021SDA500269"
                                    className="input"
                                    style={{ paddingLeft: '3rem' }}
                                    autoComplete="username"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label htmlFor="password" className="label">
                                Password
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[hsl(var(--color-muted-foreground))]" />
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Enter your password"
                                    className="input"
                                    style={{ paddingLeft: '3rem', paddingRight: '3rem' }}
                                    autoComplete="current-password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[hsl(var(--color-muted-foreground))] hover:text-[hsl(var(--color-foreground))]"
                                >
                                    {showPassword ? (
                                        <EyeOff className="w-5 h-5" />
                                    ) : (
                                        <Eye className="w-5 h-5" />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Remember & Forgot */}
                        <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="w-4 h-4 rounded border-[hsl(var(--color-border))] text-[hsl(var(--color-primary))] focus:ring-[hsl(var(--color-primary))]"
                                />
                                <span className="text-sm text-[hsl(var(--color-muted-foreground))]">
                                    Remember me
                                </span>
                            </label>
                            <Link
                                to="/forgot-password"
                                className="text-sm text-[hsl(var(--color-primary))] hover:underline"
                            >
                                Forgot password?
                            </Link>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="btn btn-primary w-full py-3 text-base"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Signing in...
                                </>
                            ) : (
                                'Sign In'
                            )}
                        </button>
                    </form>

                    {/* Register Link */}
                    <p className="text-center mt-6 text-[hsl(var(--color-muted-foreground))]">
                        Don't have an account?{' '}
                        <Link
                            to="/register"
                            className="text-[hsl(var(--color-primary))] font-medium hover:underline"
                        >
                            Register here
                        </Link>
                    </p>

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
