import { Shield, Loader2 } from 'lucide-react';
import { SignIn } from '@clerk/clerk-react';
import { useEffect, useState } from 'react';
import { publicService, PublicStats } from '../../services/public.service';

export default function LoginPage() {
    const [stats, setStats] = useState<PublicStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadStats = async () => {
            try {
                const data = await publicService.getStats();
                setStats(data);
            } catch (error) {
                console.error('Failed to load public stats:', error);
            } finally {
                setLoading(false);
            }
        };
        loadStats();
    }, []);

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
                            <p className="text-white/80 text-sm">Management System <span className="text-xs opacity-50">v2.1-dynamic</span></p>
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
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <p className="text-2xl font-bold">{stats?.totalCadets || '1200+'}</p>
                            )}
                            <p className="text-white/80 text-sm">Active Cadets</p>
                        </div>
                        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                            {loading ? (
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
                <div className="w-full max-w-md animate-fade-in flex flex-col items-center">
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

                    <div className="w-full flex justify-center">
                        <SignIn 
                            routing="path" 
                            path="/login" 
                            signUpUrl="/register"
                            fallbackRedirectUrl="/dashboard"
                            appearance={{
                                elements: {
                                    card: "shadow-none bg-transparent"
                                }
                            }}
                        />
                    </div>

                    {/* Footer */}
                    <div className="mt-8 pt-6 border-t border-[hsl(var(--color-border))] text-center w-full">
                        <p className="text-xs text-[hsl(var(--color-muted-foreground))]">
                            🫡 Jai Hind! National Cadet Corps
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
