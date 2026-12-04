import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth, UserRole } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { StudentDashboard } from './pages/StudentDashboard';
import { CareerExplorerPage } from './pages/CareerExplorerPage';
import { CompaniesPage } from './pages/CompaniesPage';
import { AssessmentsPage } from './pages/AssessmentsPage';
import { CodingArenaPage } from './pages/CodingArenaPage';
import { ResumeCentrePage } from './pages/ResumeCentrePage';
import { LiveInterviewPage } from './pages/LiveInterviewPage';
import { GroupDiscussionPage } from './pages/GroupDiscussionPage';
import { MarketSalaryPage } from './pages/MarketSalaryPage';
import { ReportsLearningPage } from './pages/ReportsLearningPage';
import { JobTrackerPage } from './pages/JobTrackerPage';
import { ProfilePage } from './pages/ProfilePage';
import { FacultyDashboard } from './pages/FacultyDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { LoadingSpinner } from './components/ui/BadgesAndCards';

const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles?: UserRole[] }> = ({
  children,
  allowedRoles,
}) => {
  const { user, isLoading } = useAuth();
  if (isLoading) return <LoadingSpinner label="Verifying session..." />;
  if (!user) return <Navigate to="/auth" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<StudentDashboard />} />
              <Route path="careers" element={<CareerExplorerPage />} />
              <Route path="companies" element={<CompaniesPage />} />
              <Route path="assessments" element={<AssessmentsPage />} />
              <Route path="coding" element={<CodingArenaPage />} />
              <Route path="resumes" element={<ResumeCentrePage />} />
              <Route path="interviews" element={<LiveInterviewPage />} />
              <Route path="gd" element={<GroupDiscussionPage />} />
              <Route path="market" element={<MarketSalaryPage />} />
              <Route path="reports" element={<ReportsLearningPage />} />
              <Route path="jobs" element={<JobTrackerPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route
                path="faculty"
                element={
                  <ProtectedRoute allowedRoles={['faculty', 'admin']}>
                    <FacultyDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
