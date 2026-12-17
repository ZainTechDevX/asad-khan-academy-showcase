import { Link, useNavigate, useLocation } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const isLoggedIn = !!localStorage.getItem("access_token");

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    navigate("/login");
  };

  const linkClass = (path) =>
    `transition-all duration-300 ease-in-out text-sm font-medium pb-1 border-b-2 ${
      location.pathname === path
        ? "text-ink font-semibold border-amber"
        : "text-gray-600 hover:text-ink border-transparent"
    }`;

  return (
    <nav className="border-b border-brand-border px-4 py-3 bg-paper">
      <div className="max-w-5xl mx-auto flex items-center justify-between">
        <Link to="/" className="font-heading text-lg font-bold text-ink">
          Asad Khan Academy
        </Link>
        <div className="flex items-center gap-4">
          {isLoggedIn ? (
            <>
              <Link to="/my-courses" className={linkClass("/my-courses")}>
                My Courses
              </Link>
              <Link to="/profile" className={linkClass("/profile")}>
                My Profile
              </Link>
              <button
                onClick={handleLogout}
                className="text-sm font-medium text-gray-600 hover:text-ink"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={linkClass("/login")}>
                Login
              </Link>
              <Link
                to="/register"
                className="text-sm font-medium bg-amber text-ink px-4 py-1.5 rounded hover:bg-amber-dark hover:text-white transition-colors"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;