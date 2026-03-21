import { Routes, Route, Navigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import ProtectedRoute from "../components/ProtectedRoute";
import DashboardLayout from "../layouts/DashboardLayout";

import LoginPage from "../pages/auth/LoginPage";
import StudentDashboard from "../pages/student/StudentDashboard";
import QRScannerPage from "../pages/student/QRScannerPage";
import AttendanceHistory from "../pages/student/AttendanceHistory";
import FacultyDashboard from "../pages/faculty/FacultyDashboard";
import StartAttendancePage from "../pages/faculty/StartAttendancePage";
import SessionPage from "../pages/faculty/SessionPage";
import FacultyReports from "../pages/faculty/FacultyReports";
import AdminDashboard from "../pages/admin/AdminDashboard";
import SignupPage from "../pages/auth/SignupPage";

const AppRoutes = () => (
  <AnimatePresence mode="wait">
    <Routes>
      {/* Public */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/signup" element={<SignupPage />} />

      {/* Student */}
      <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/scan" element={<QRScannerPage />} />
          <Route path="/student/history" element={<AttendanceHistory />} />
        </Route>
      </Route>

      {/* Faculty */}
      <Route element={<ProtectedRoute allowedRoles={["faculty"]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/faculty/dashboard" element={<FacultyDashboard />} />
          <Route path="/faculty/start-attendance" element={<StartAttendancePage />} />
          <Route path="/faculty/session" element={<SessionPage />} />
          <Route path="/faculty/reports" element={<FacultyReports />} />
        </Route>
      </Route>

      {/* Admin */}
      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  </AnimatePresence>
);

export default AppRoutes;