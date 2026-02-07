import React, { useEffect, useState } from "react";
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { UserRole } from './types';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

// Lazy load pages
import Login from './pages/Login';
import StudentDashboard from './pages/student/Dashboard';
import GradesPage from './pages/student/Grades';
import Profile from './pages/student/Profile';
import SchedulePage from './pages/student/Schedule';
import ProgressPage from './pages/student/Progress';
import TeacherClasses from './pages/teacher/Classes';
import ClassDetails from './pages/teacher/ClassDetails';
import GradeEntry from './pages/teacher/GradeEntry';
import UserManagement from './pages/admin/UserManagement';
import CourseManagement from './pages/admin/CourseManagement';
import Announcements from './pages/Announcements';
import ChangePassword from './pages/ChangePassword';
import Settings from './pages/admin/Settings';

// 👉 Component StudentList (dùng để test API MongoDB)
function StudentList() {
  const [students, setStudents] = useState<any[]>([]);

  useEffect(() => {
    fetch("https://educhain-backend-production.up.railway.app/api/students")
      .then((res) => {
        if (!res.ok) throw new Error("Network response was not ok");
        return res.json();
      })
      .then((data) => {
        console.log("📦 Dữ liệu nhận được từ backend:", data);
        setStudents(data);
      })
      .catch((err) => console.error("❌ Lỗi khi tải dữ liệu:", err));
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Danh sách sinh viên</h2>
      {students.length === 0 ? (
        <p>⚠️ Không có sinh viên nào trong cơ sở dữ liệu.</p>
      ) : (
        <ul className="list-disc pl-5">
          {students.map((s) => (
            <li key={s._id}>
              {s.name} — {s.email}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
<Route
  path="/courses"
  element={
    <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
      <CourseManagement />
    </ProtectedRoute>
  }
/>


// 👉 Route chuyển dashboard dựa trên role
const DashboardSwitch = () => {
  const { user } = useAuth();

  if (user?.role === UserRole.STUDENT) return <StudentDashboard />;
  if (user?.role === UserRole.TEACHER) return <TeacherClasses />;
  if (user?.role === UserRole.ADMIN) return <UserManagement />;

  return <Navigate to="/login" />;
};

// 👉 App chính
const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route element={<Layout />}>
            {/* Trang chính */}
            <Route path="/" element={
              <ProtectedRoute>
                <DashboardSwitch />
              </ProtectedRoute>
            } />

            {/* Route test MongoDB */}
            <Route path="/students" element={<StudentList />} />

            {/* Common Routes */}
            <Route path="/announcements" element={
              <ProtectedRoute>
                <Announcements />
              </ProtectedRoute>
            } />
            <Route path="/change-password" element={
              <ProtectedRoute>
                <ChangePassword />
              </ProtectedRoute>
            } />

            {/* Student Routes */}
            <Route path="/grades" element={
              <ProtectedRoute allowedRoles={[UserRole.STUDENT]}>
                <GradesPage />
              </ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute allowedRoles={[UserRole.STUDENT]}>
                <Profile />
              </ProtectedRoute>
            } />
            <Route path="/progress" element={
              <ProtectedRoute allowedRoles={[UserRole.STUDENT]}>
                <ProgressPage />
              </ProtectedRoute>
            } />
            <Route path="/schedule" element={
              <ProtectedRoute allowedRoles={[UserRole.STUDENT]}>
                <SchedulePage />
              </ProtectedRoute>
            } />

            {/* Teacher Routes */}
            <Route path="/classes" element={
              <ProtectedRoute allowedRoles={[UserRole.TEACHER]}>
                <TeacherClasses />
              </ProtectedRoute>
            } />
            <Route path="/classes/:courseId" element={
              <ProtectedRoute allowedRoles={[UserRole.TEACHER]}>
                <ClassDetails />
              </ProtectedRoute>
            } />
            <Route path="/grade-entry" element={
              <ProtectedRoute allowedRoles={[UserRole.TEACHER]}>
                <GradeEntry />
              </ProtectedRoute>
            } />

            {/* Admin Routes */}
            <Route path="/users" element={
              <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                <UserManagement />
              </ProtectedRoute>
            } />
            <Route path="/courses" element={
              <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                <CourseManagement />
              </ProtectedRoute>
            } />
            <Route path="/settings" element={
              <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                <Settings />
              </ProtectedRoute>
            } />
          </Route>

          {/* Redirect mặc định */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
