import { Shield, CheckCircle2 } from 'lucide-react';
import { SignUp } from '@clerk/clerk-react';

export default function RegisterPage() {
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
                        Register with your mobile number or email to access your digital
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
                <div className="w-full max-w-md animate-fade-in flex flex-col items-center">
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

                    <div className="w-full flex justify-center">
                        <SignUp 
                            routing="path" 
                            path="/register" 
                            signInUrl="/login"
                            fallbackRedirectUrl="/dashboard"
                            appearance={{
                                elements: {
                                    card: "shadow-none bg-transparent"
                                }
                            }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
