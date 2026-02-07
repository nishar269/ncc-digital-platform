import { useState } from 'react';
import { Settings, User, Bell, Shield, Moon, Sun, Save, Eye, EyeOff, Check } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '../../store/hooks';

interface NotificationSettings {
    emailNotifications: boolean;
    pushNotifications: boolean;
    attendanceAlerts: boolean;
    campReminders: boolean;
    announcementAlerts: boolean;
}

interface SecuritySettings {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}

export function SettingsPage() {
    const { user } = useAppSelector((state) => state.auth);
    const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'security' | 'appearance'>('profile');
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [saveStatus, setSaveStatus] = useState<string | null>(null);
    const [isDarkMode, setIsDarkMode] = useState(document.documentElement.classList.contains('dark'));

    const [notifications, setNotifications] = useState<NotificationSettings>({
        emailNotifications: true,
        pushNotifications: true,
        attendanceAlerts: true,
        campReminders: true,
        announcementAlerts: true,
    });

    const [security, setSecurity] = useState<SecuritySettings>({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });

    const [profile, setProfile] = useState({
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        email: user?.email || '',
        phone: user?.phone || '',
    });

    const handleSave = (section: string) => {
        setSaveStatus(`${section} saved successfully!`);
        setTimeout(() => setSaveStatus(null), 3000);
    };

    const toggleDarkMode = () => {
        setIsDarkMode(!isDarkMode);
        document.documentElement.classList.toggle('dark');
    };

    const tabs = [
        { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
        { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" /> },
        { id: 'security', label: 'Security', icon: <Shield className="w-4 h-4" /> },
        { id: 'appearance', label: 'Appearance', icon: <Moon className="w-4 h-4" /> },
    ];

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shadow-lg">
                    <Settings className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-[hsl(var(--color-foreground))]">
                        Settings
                    </h1>
                    <p className="text-sm text-[hsl(var(--color-muted-foreground))]">
                        Manage your account settings and preferences
                    </p>
                </div>
            </div>

            {/* Save Status */}
            {saveStatus && (
                <div className="bg-[hsl(var(--color-success)/0.1)] border border-[hsl(var(--color-success)/0.3)] text-[hsl(var(--color-success))] px-4 py-3 rounded-lg flex items-center gap-2">
                    <Check className="w-5 h-5" />
                    {saveStatus}
                </div>
            )}

            <div className="grid lg:grid-cols-4 gap-6">
                {/* Sidebar Tabs */}
                <div className="lg:col-span-1">
                    <div className="card-ncc">
                        <nav className="space-y-1">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id as any)}
                                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all ${activeTab === tab.id
                                        ? 'bg-[hsl(var(--color-primary))] text-white shadow-md'
                                        : 'text-[hsl(var(--color-muted-foreground))] hover:bg-[hsl(var(--color-muted))] hover:text-[hsl(var(--color-foreground))]'
                                        }`}
                                >
                                    {tab.icon}
                                    <span className="font-medium">{tab.label}</span>
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>

                {/* Content Area */}
                <div className="lg:col-span-3">
                    {/* Profile Settings */}
                    {activeTab === 'profile' && (
                        <div className="card-ncc space-y-6">
                            <h2 className="text-lg font-semibold text-[hsl(var(--color-foreground))] pb-3 border-b border-[hsl(var(--color-border))]">
                                Profile Information
                            </h2>

                            <div className="grid sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-[hsl(var(--color-foreground))] mb-2">
                                        First Name
                                    </label>
                                    <input
                                        type="text"
                                        className="input"
                                        value={profile.firstName}
                                        onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[hsl(var(--color-foreground))] mb-2">
                                        Last Name
                                    </label>
                                    <input
                                        type="text"
                                        className="input"
                                        value={profile.lastName}
                                        onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-[hsl(var(--color-foreground))] mb-2">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    className="input"
                                    value={profile.email}
                                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-[hsl(var(--color-foreground))] mb-2">
                                    Phone Number
                                </label>
                                <input
                                    type="tel"
                                    className="input"
                                    value={profile.phone}
                                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-[hsl(var(--color-foreground))] mb-2">
                                    Regimental Number
                                </label>
                                <input
                                    type="text"
                                    className="input bg-[hsl(var(--color-muted))]"
                                    value={user?.regimentalNumber || ''}
                                    disabled
                                />
                                <p className="text-xs text-[hsl(var(--color-muted-foreground))] mt-1">
                                    Regimental number cannot be changed
                                </p>
                            </div>

                            <div className="flex justify-end pt-4">
                                <button
                                    onClick={() => handleSave('Profile')}
                                    className="btn btn-primary flex items-center gap-2"
                                >
                                    <Save className="w-4 h-4" />
                                    Save Changes
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Notification Settings */}
                    {activeTab === 'notifications' && (
                        <div className="card-ncc space-y-6">
                            <h2 className="text-lg font-semibold text-[hsl(var(--color-foreground))] pb-3 border-b border-[hsl(var(--color-border))]">
                                Notification Preferences
                            </h2>

                            <div className="space-y-4">
                                {[
                                    { key: 'emailNotifications', label: 'Email Notifications', desc: 'Receive updates via email' },
                                    { key: 'pushNotifications', label: 'Push Notifications', desc: 'Browser push notifications' },
                                    { key: 'attendanceAlerts', label: 'Attendance Alerts', desc: 'Notifications about attendance marking' },
                                    { key: 'campReminders', label: 'Camp Reminders', desc: 'Reminders for upcoming camps' },
                                    { key: 'announcementAlerts', label: 'Announcement Alerts', desc: 'New announcement notifications' },
                                ].map((item) => (
                                    <div
                                        key={item.key}
                                        className="flex items-center justify-between p-4 rounded-lg bg-[hsl(var(--color-muted)/0.3)] hover:bg-[hsl(var(--color-muted)/0.5)] transition-colors"
                                    >
                                        <div>
                                            <p className="font-medium text-[hsl(var(--color-foreground))]">
                                                {item.label}
                                            </p>
                                            <p className="text-sm text-[hsl(var(--color-muted-foreground))]">
                                                {item.desc}
                                            </p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                                type="checkbox"
                                                className="sr-only peer"
                                                checked={notifications[item.key as keyof NotificationSettings]}
                                                onChange={() =>
                                                    setNotifications({
                                                        ...notifications,
                                                        [item.key]: !notifications[item.key as keyof NotificationSettings],
                                                    })
                                                }
                                            />
                                            <div className="w-11 h-6 bg-[hsl(var(--color-muted))] peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[hsl(var(--color-primary)/0.3)] rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[hsl(var(--color-primary))]"></div>
                                        </label>
                                    </div>
                                ))}
                            </div>

                            <div className="flex justify-end pt-4">
                                <button
                                    onClick={() => handleSave('Notifications')}
                                    className="btn btn-primary flex items-center gap-2"
                                >
                                    <Save className="w-4 h-4" />
                                    Save Preferences
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Security Settings */}
                    {activeTab === 'security' && (
                        <div className="card-ncc space-y-6">
                            <h2 className="text-lg font-semibold text-[hsl(var(--color-foreground))] pb-3 border-b border-[hsl(var(--color-border))]">
                                Change Password
                            </h2>

                            <div>
                                <label className="block text-sm font-medium text-[hsl(var(--color-foreground))] mb-2">
                                    Current Password
                                </label>
                                <div className="relative">
                                    <input
                                        type={showCurrentPassword ? 'text' : 'password'}
                                        className="input pr-10"
                                        value={security.currentPassword}
                                        onChange={(e) => setSecurity({ ...security, currentPassword: e.target.value })}
                                        placeholder="Enter current password"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[hsl(var(--color-muted-foreground))]"
                                    >
                                        {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-[hsl(var(--color-foreground))] mb-2">
                                    New Password
                                </label>
                                <div className="relative">
                                    <input
                                        type={showNewPassword ? 'text' : 'password'}
                                        className="input pr-10"
                                        value={security.newPassword}
                                        onChange={(e) => setSecurity({ ...security, newPassword: e.target.value })}
                                        placeholder="Enter new password"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[hsl(var(--color-muted-foreground))]"
                                    >
                                        {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-[hsl(var(--color-foreground))] mb-2">
                                    Confirm New Password
                                </label>
                                <div className="relative">
                                    <input
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        className="input pr-10"
                                        value={security.confirmPassword}
                                        onChange={(e) => setSecurity({ ...security, confirmPassword: e.target.value })}
                                        placeholder="Confirm new password"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[hsl(var(--color-muted-foreground))]"
                                    >
                                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            <div className="bg-[hsl(var(--color-warning)/0.1)] border border-[hsl(var(--color-warning)/0.3)] rounded-lg p-4">
                                <h4 className="font-medium text-[hsl(var(--color-warning))] mb-2">Password Requirements</h4>
                                <ul className="text-sm text-[hsl(var(--color-muted-foreground))] space-y-1">
                                    <li>• At least 8 characters long</li>
                                    <li>• Contains uppercase and lowercase letters</li>
                                    <li>• Contains at least one number</li>
                                    <li>• Contains at least one special character</li>
                                </ul>
                            </div>

                            <div className="flex justify-end pt-4">
                                <button
                                    onClick={() => handleSave('Password')}
                                    className="btn btn-primary flex items-center gap-2"
                                >
                                    <Shield className="w-4 h-4" />
                                    Update Password
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Appearance Settings */}
                    {activeTab === 'appearance' && (
                        <div className="card-ncc space-y-6">
                            <h2 className="text-lg font-semibold text-[hsl(var(--color-foreground))] pb-3 border-b border-[hsl(var(--color-border))]">
                                Appearance Settings
                            </h2>

                            <div className="flex items-center justify-between p-4 rounded-lg bg-[hsl(var(--color-muted)/0.3)]">
                                <div className="flex items-center gap-4">
                                    {isDarkMode ? (
                                        <Moon className="w-8 h-8 text-[hsl(var(--color-primary))]" />
                                    ) : (
                                        <Sun className="w-8 h-8 text-[hsl(var(--color-warning))]" />
                                    )}
                                    <div>
                                        <p className="font-medium text-[hsl(var(--color-foreground))]">
                                            {isDarkMode ? 'Dark Mode' : 'Light Mode'}
                                        </p>
                                        <p className="text-sm text-[hsl(var(--color-muted-foreground))]">
                                            {isDarkMode
                                                ? 'Switch to light mode for a brighter interface'
                                                : 'Switch to dark mode for a darker interface'}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={toggleDarkMode}
                                    className="btn btn-secondary flex items-center gap-2"
                                >
                                    {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                                    Switch to {isDarkMode ? 'Light' : 'Dark'}
                                </button>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 rounded-lg border-2 border-[hsl(var(--color-border))] cursor-pointer hover:border-[hsl(var(--color-primary))] transition-colors">
                                    <div className="h-20 bg-white rounded mb-2 flex items-center justify-center">
                                        <Sun className="w-8 h-8 text-gray-600" />
                                    </div>
                                    <p className="text-center font-medium text-[hsl(var(--color-foreground))]">Light</p>
                                </div>
                                <div className="p-4 rounded-lg border-2 border-[hsl(var(--color-border))] cursor-pointer hover:border-[hsl(var(--color-primary))] transition-colors">
                                    <div className="h-20 bg-gray-800 rounded mb-2 flex items-center justify-center">
                                        <Moon className="w-8 h-8 text-gray-200" />
                                    </div>
                                    <p className="text-center font-medium text-[hsl(var(--color-foreground))]">Dark</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default SettingsPage;
