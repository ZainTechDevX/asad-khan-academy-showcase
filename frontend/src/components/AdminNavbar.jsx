import { NavLink, useNavigate, useLocation } from "react-router-dom";

function AdminNavbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const isLoggedIn = !!localStorage.getItem("admin_access_token");

  // Don't show any navbar on the login page
  if (location.pathname === "/admin/login") {
    return null;
  }

  const handleLogout = () => {
    localStorage.removeItem("admin_access_token");
    localStorage.removeItem("admin_refresh_token");
    navigate("/admin/login");
  };

  const linkClass = ({ isActive }) =>
    isActive
      ? "text-ink font-semibold border-b-2 border-amber pb-1"
      : "text-gray-600 hover:text-ink pb-1 border-b-2 border-transparent";

  return (
    <nav className="border-b border-brand-border px-4 py-3 flex justify-between items-center bg-paper">
      <NavLink to="/admin/dashboard" className="font-heading font-semibold text-ink">
        Asad Khan Academy — Admin
      </NavLink>
      <div className="flex gap-4 items-center text-sm">
        {isLoggedIn ? (
          <>
            <NavLink to="/admin/dashboard" className={linkClass}>
              Dashboard
            </NavLink>
            <NavLink to="/admin/courses" className={linkClass}>
              Courses
            </NavLink>
            <NavLink to="/admin/users" className={linkClass}>
              Users
            </NavLink>
            <NavLink to="/admin/enrollments" className={linkClass}>
              Enrollments
            </NavLink>
            <NavLink to="/admin/leads" className={linkClass}>
              Leads
            </NavLink>
            <NavLink to="/admin/profile" className={linkClass}>
              My Profile
            </NavLink>
            <button onClick={handleLogout} className="text-red-600 hover:underline">
              Logout
            </button>
          </>
        ) : (
          <NavLink to="/admin/login" className="text-gray-600 hover:text-ink">
            Login
          </NavLink>
        )}
      </div>
    </nav>
  );
}

export default AdminNavbar;