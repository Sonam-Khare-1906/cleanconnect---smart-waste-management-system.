import { Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from '../layouts/MainLayout';
import { ProtectedRoute } from '../components/common/ProtectedRoute';
import { HomePage } from '../pages/HomePage';
import { AboutPage } from '../pages/AboutPage';
import { HowItWorksPage } from '../pages/HowItWorksPage';
import { ContactPage } from '../pages/ContactPage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { CitizenDashboardPage } from '../pages/CitizenDashboardPage';
import { CitizenComplaintPage } from '../pages/CitizenComplaintPage';
import { MyComplaintsPage } from '../pages/MyComplaintsPage';
import { ComplaintDetailsPage } from '../pages/ComplaintDetailsPage';
import { TrackComplaintPage } from '../pages/TrackComplaintPage';
import { LifecyclePage } from '../pages/LifecyclePage';
import { NotificationsPage } from '../pages/NotificationsPage';
import { AuthorityDashboardPage } from '../pages/AuthorityDashboardPage';
import { StaffDashboardPage } from '../pages/StaffDashboardPage';
import { NgoDashboardPage } from '../pages/NgoDashboardPage';
import { AdminDashboardPage } from '../pages/AdminDashboardPage';

/**
 * Centralized React Router configuration.
 * Note: Frontend ProtectedRoute is for navigation UX only and does NOT replace
 * backend JWT authentication and role-based authorization checks.
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* Public Website & Demo Authentication */}
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Citizen Portal & Shared Tracking Tools */}
        <Route path="/dashboard" element={<CitizenDashboardPage />} />
        <Route path="/report" element={<CitizenComplaintPage />} />
        <Route path="/complaints" element={<MyComplaintsPage />} />
        <Route path="/complaints/:complaintId" element={<ComplaintDetailsPage />} />
        <Route path="/track" element={<TrackComplaintPage />} />
        <Route path="/lifecycle" element={<LifecyclePage />} />
        <Route path="/notifications" element={<NotificationsPage />} />

        {/* Role-Specific Interactive Dashboards (Demo RBAC Guards) */}
        <Route
          path="/authority"
          element={
            <ProtectedRoute allowedRoles={['authority', 'admin']}>
              <AuthorityDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff"
          element={
            <ProtectedRoute allowedRoles={['staff', 'admin']}>
              <StaffDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ngo"
          element={
            <ProtectedRoute allowedRoles={['ngo', 'admin']}>
              <NgoDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
