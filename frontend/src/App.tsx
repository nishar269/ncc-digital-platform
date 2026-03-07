import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { store } from './store';
import { DashboardLayout } from './components/layout';
import { ProtectedRoute, AuthWrapper } from './components/auth';
import { LoginPage, RegisterPage, CompleteProfilePage } from './pages/auth';
import { DashboardPage } from './pages/dashboard';
import { ProfilePage } from './pages/profile';
import { DocumentsPage } from './pages/documents';
import { AttendancePage, MarkAttendancePage } from './pages/attendance';
import { CampsPage, CampDetailsPage, CampFormPage } from './pages/camps';
import { AnnouncementsPage } from './pages/announcements';
import { CalendarPage } from './pages/calendar';
import { RequestsPage } from './pages/requests';
import { CadetsPage } from './pages/cadets';
import { AchievementsPage } from './pages/achievements';
import { GalleryPage } from './pages/gallery';
import { DisciplinaryPage } from './pages/disciplinary';
import { MedicalPage } from './pages/medical';
import { ReportsPage } from './pages/reports';
import { AIBotPage } from './pages/ai-bot';
import { AnalyticsPage } from './pages/analytics';
import { HandbookPage } from './pages/handbook';
import { SettingsPage } from './pages/settings';
import { UserRole } from './types';
import { Toaster } from 'react-hot-toast';

// Create React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthWrapper>
            <Toaster position="top-right" />
            <Routes>
              {/* Public Routes */}
              <Route path="/login/*" element={<LoginPage />} />
              <Route path="/register/*" element={<RegisterPage />} />

              {/* Protected Routes */}
              <Route
                path="/complete-profile"
                element={
                  <ProtectedRoute>
                    <CompleteProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="documents" element={<DocumentsPage />} />

                {/* Attendance Routes */}
                <Route path="attendance" element={<AttendancePage />} />
                <Route
                  path="attendance/mark"
                  element={
                    <ProtectedRoute allowedRoles={[UserRole.ANO, UserRole.SENIOR_CADET, UserRole.SUPER_ADMIN]}>
                      <MarkAttendancePage />
                    </ProtectedRoute>
                  }
                />

                {/* Camps Routes */}
                <Route path="camps" element={<CampsPage />} />
                <Route path="camps/:campId" element={<CampDetailsPage />} />
                <Route
                  path="camps/new"
                  element={
                    <ProtectedRoute allowedRoles={[UserRole.ANO, UserRole.SUPER_ADMIN]}>
                      <CampFormPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="camps/:campId/edit"
                  element={
                    <ProtectedRoute allowedRoles={[UserRole.ANO, UserRole.SUPER_ADMIN]}>
                      <CampFormPage />
                    </ProtectedRoute>
                  }
                />

                {/* Announcements & Calendar Routes */}
                <Route path="announcements" element={<AnnouncementsPage />} />
                <Route path="calendar" element={<CalendarPage />} />

                {/* Requests Route */}
                <Route path="requests" element={<RequestsPage />} />

                {/* Cadets Management Route (ANO/Admin only) */}
                <Route
                  path="cadets"
                  element={
                    <ProtectedRoute allowedRoles={[UserRole.ANO, UserRole.SUPER_ADMIN]}>
                      <CadetsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Achievements & Gallery Routes */}
                <Route path="achievements" element={<AchievementsPage />} />
                <Route path="gallery" element={<GalleryPage />} />

                {/* Disciplinary Records (ANO/Admin only) */}
                <Route
                  path="disciplinary"
                  element={
                    <ProtectedRoute allowedRoles={[UserRole.ANO, UserRole.SUPER_ADMIN]}>
                      <DisciplinaryPage />
                    </ProtectedRoute>
                  }
                />

                {/* Medical & Emergency */}
                <Route path="medical" element={<MedicalPage />} />

                {/* Reports & Compliance (ANO/Admin only) */}
                <Route
                  path="reports"
                  element={
                    <ProtectedRoute allowedRoles={[UserRole.ANO, UserRole.SUPER_ADMIN]}>
                      <ReportsPage />
                    </ProtectedRoute>
                  }
                />

                {/* NCC AI Bot */}
                <Route path="ai-bot" element={<AIBotPage />} />

                {/* NCC Handbook */}
                <Route path="handbook" element={<HandbookPage />} />

                {/* Analytics Dashboard (Super Admin only) */}
                <Route
                  path="analytics"
                  element={
                    <ProtectedRoute allowedRoles={[UserRole.SUPER_ADMIN]}>
                      <AnalyticsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Settings Route */}
                <Route path="settings" element={<SettingsPage />} />
              </Route>

              {/* Unauthorized */}
              <Route path="/unauthorized" element={<UnauthorizedPage />} />

              {/* 404 */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </AuthWrapper>
        </BrowserRouter>
      </QueryClientProvider>
    </Provider>
  );
}

// Placeholder component for pages to be implemented
function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">{title}</h1>
        <p className="text-[hsl(var(--color-muted-foreground))]">
          This page is coming soon in Phase 2+
        </p>
      </div>
    </div>
  );
}

function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[hsl(var(--color-background))]">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-[hsl(var(--color-error))] mb-4">403</h1>
        <p className="text-xl mb-4">Unauthorized Access</p>
        <p className="text-[hsl(var(--color-muted-foreground))] mb-6">
          You don't have permission to view this page.
        </p>
        <a href="/dashboard" className="btn btn-primary">
          Go to Dashboard
        </a>
      </div>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[hsl(var(--color-background))]">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-[hsl(var(--color-muted-foreground))] mb-4">404</h1>
        <p className="text-xl mb-4">Page Not Found</p>
        <p className="text-[hsl(var(--color-muted-foreground))] mb-6">
          The page you're looking for doesn't exist.
        </p>
        <a href="/dashboard" className="btn btn-primary">
          Go to Dashboard
        </a>
      </div>
    </div>
  );
}

export default App;
