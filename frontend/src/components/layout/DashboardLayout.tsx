import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

export default function DashboardLayout() {
    return (
        <div className="min-h-screen bg-[hsl(var(--color-background))]">
            {/* Sidebar is a drawer overlay */}
            <Sidebar />
            {/* Main content - full width, sidebar overlays when open */}
            <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-1 p-4 lg:p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
