import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/axios";

const containerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.post("/auth/login/", { email, password });
      const access = res.data.access;
      const refresh = res.data.refresh;

      const payload = JSON.parse(atob(access.split(".")[1]));

      if (payload.role !== "admin") {
        setError("This account is not an admin account.");
        setLoading(false);
        return;
      }

      localStorage.setItem("admin_access_token", access);
      localStorage.setItem("admin_refresh_token", refresh);
      navigate("/admin/dashboard");
    } catch (err) {
      setError("Incorrect email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center px-4">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="w-full max-w-sm bg-white rounded-xl border border-brand-border shadow-sm p-8"
      >
        {/* Logo */}
        <motion.div variants={itemVariants} className="flex justify-center mb-5">
          <div className="w-12 h-12 rounded-xl bg-amber flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-6 h-6"
            >
              <path d="M22 10 12 5 2 10l10 5 10-5Z" />
              <path d="M6 12v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5" />
              <path d="M22 10v6" />
            </svg>
          </div>
        </motion.div>

        {/* Title */}
        <motion.p
          variants={itemVariants}
          className="text-sm text-gray-500 text-center mt-1 mb-6"
        >
          Admin panel
        </motion.p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <motion.div variants={itemVariants}>
            <label className="block text-sm font-medium text-ink mb-1">
              Email
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border border-brand-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent"
            />
          </motion.div>

          <motion.div variants={itemVariants}>
            <label className="block text-sm font-medium text-ink mb-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full border border-brand-border rounded-lg pl-4 pr-16 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-teal"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </motion.div>

          {error && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-red-600 text-sm text-center"
            >
              {error}
            </motion.p>
          )}

          <motion.button
            variants={itemVariants}
            type="submit"
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full bg-amber text-white rounded-lg py-2.5 text-sm font-semibold hover:bg-amber-dark transition-colors disabled:opacity-50"
          >
                       {loading ? "Signing in..." : "Sign in"}
          </motion.button>
        </form>

        {/* Footer */}
        <motion.p
          variants={itemVariants}
          className="text-xs text-gray-400 text-center mt-6"
        >
          © {new Date().getFullYear()} Asad Khan Academy. All rights reserved.
        </motion.p>
      </motion.div>
    </div>
  );
}

export default AdminLogin;