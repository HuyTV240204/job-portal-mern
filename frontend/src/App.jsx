import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Auth & Public pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import HomePage from './pages/public/HomePage';
import JobListPage from './pages/public/JobListPage';
import JobDetailPage from './pages/public/JobDetailPage';

// Candidate pages
import MyApplicationsPage from './pages/candidate/MyApplicationsPage';
import CandidateTasksPage from './pages/candidate/CandidateTasksPage';

// Recruiter pages
import RecruiterJobsPage from './pages/recruiter/RecruiterJobsPage';
import JobFormPage from './pages/recruiter/JobFormPage';
import JobApplicantsPage from './pages/recruiter/JobApplicantsPage';
import RecruiterTasksPage from './pages/recruiter/RecruiterTasksPage';

// Admin pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import ManageUsersPage from './pages/admin/ManageUsersPage';
import ManageJobsPage from './pages/admin/ManageJobsPage';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route element={<MainLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/jobs" element={<JobListPage />} />
              <Route path="/jobs/:id" element={<JobDetailPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* Candidate Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['candidate']} />}>
              <Route path="/candidate" element={<DashboardLayout />}>
                <Route index element={<Navigate to="applications" replace />} />
                <Route path="applications" element={<MyApplicationsPage />} />
                <Route path="tasks" element={<CandidateTasksPage />} />
              </Route>
            </Route>

            {/* Recruiter Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['recruiter']} />}>
              <Route path="/recruiter" element={<DashboardLayout />}>
                <Route index element={<Navigate to="jobs" replace />} />
                <Route path="jobs" element={<RecruiterJobsPage />} />
                <Route path="jobs/new" element={<JobFormPage />} />
                <Route path="jobs/:id/edit" element={<JobFormPage />} />
                <Route path="jobs/:id/applicants" element={<JobApplicantsPage />} />
                <Route path="tasks" element={<RecruiterTasksPage />} />
              </Route>
            </Route>

            {/* Admin Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route path="/admin" element={<DashboardLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboardPage />} />
                <Route path="users" element={<ManageUsersPage />} />
                <Route path="jobs" element={<ManageJobsPage />} />
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
