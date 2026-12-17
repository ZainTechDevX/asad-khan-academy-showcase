import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import CourseList from "./pages/CourseList";
import CourseDetail from "./pages/CourseDetail";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MyCourses from "./pages/MyCourses";
import Profile from "./pages/Profile";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminCourses from "./pages/AdminCourses";
import AdminUsers from "./pages/AdminUsers";
import AdminEnrollments from "./pages/AdminEnrollments";
import AdminLeads from "./pages/AdminLeads";
import AdminProfile from "./pages/AdminProfile";
import Navbar from "./components/Navbar";
import AdminNavbar from "./components/AdminNavbar";
import ProtectedRoute from "./components/ProtectedRoute";
import PageTransition from "./components/PageTransition";
function AppNavbar() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");
  const isAdminLoginPage = location.pathname === "/admin/login";

  if (isAdminLoginPage) {
    return null;
  }

  return isAdminRoute ? <AdminNavbar /> : <Navbar />;
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <PageTransition>
              <CourseList />
            </PageTransition>
          }
        />
        <Route
          path="/courses/:id"
          element={
            <ProtectedRoute>
              <PageTransition>
                <CourseDetail />
              </PageTransition>
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-courses"
          element={
            <ProtectedRoute>
              <PageTransition>
                <MyCourses />
              </PageTransition>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <PageTransition>
                <Profile />
              </PageTransition>
            </ProtectedRoute>
          }
        />
        <Route
          path="/login"
          element={
            <PageTransition>
              <Login />
            </PageTransition>
          }
        />
        <Route
          path="/register"
          element={
            <PageTransition>
              <Register />
            </PageTransition>
          }
        />
        <Route
          path="/admin/login"
          element={
            <PageTransition>
              <AdminLogin />
            </PageTransition>
          }
        />
        <Route
          path="/admin/dashboard"
          element={
            <PageTransition>
              <AdminDashboard />
            </PageTransition>
          }
        />
        <Route
          path="/admin/courses"
          element={
            <PageTransition>
              <AdminCourses />
            </PageTransition>
          }
        />
        <Route
          path="/admin/users"
          element={
            <PageTransition>
              <AdminUsers />
            </PageTransition>
          }
        />
        <Route
          path="/admin/enrollments"
          element={
            <PageTransition>
              <AdminEnrollments />
            </PageTransition>
          }
        />
        <Route
          path="/admin/leads"
          element={
            <PageTransition>
              <AdminLeads />
            </PageTransition>
          }
        />
        <Route
          path="/admin/profile"
          element={
            <PageTransition>
              <AdminProfile />
            </PageTransition>
          }
        />

      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppNavbar />
      <AnimatedRoutes />
    </BrowserRouter>
  );
}

export default App;