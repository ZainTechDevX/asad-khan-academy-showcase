import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";

const containerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("admin_access_token");
    axios
      .get(`${import.meta.env.VITE_API_BASE_URL}/auth/admin/dashboard-stats/`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setStats(res.data))
      .catch(() => setError("Couldn't load stats."))
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <p className="text-gray-500 text-sm">Loading...</p>
      </div>
    );

  if (error)
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <p className="text-red-600 text-sm">{error}</p>
      </div>
    );

  const cards = [
    { label: "Total Users", value: stats.total_users },
    { label: "Total Courses", value: stats.total_courses },
    { label: "Total Enrollments", value: stats.total_enrollments },
    { label: "Total Leads", value: stats.total_leads },
  ];

  const links = [
    { to: "/admin/courses", label: "Manage Courses" },
    { to: "/admin/users", label: "Manage Users" },
    { to: "/admin/enrollments", label: "Manage Enrollments" },
    { to: "/admin/leads", label: "Manage Leads" },
  ];

  return (
    <div className="min-h-screen bg-paper px-4 py-10">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="max-w-5xl mx-auto"
      >
        <motion.h1
          variants={itemVariants}
          className="font-heading text-2xl font-bold text-ink mb-1"
        >
          Admin Dashboard
        </motion.h1>
        <motion.p variants={itemVariants} className="text-sm text-gray-500 mb-8">
          Overview of your platform's activity
        </motion.p>

        {/* Stat cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          {cards.map((card) => (
            <motion.div
              key={card.label}
              variants={itemVariants}
              className="bg-white rounded-xl border border-brand-border shadow-sm p-6 text-center"
            >
              <p className="font-heading text-3xl font-bold text-amber">
                {card.value}
              </p>
              <p className="text-sm text-gray-500 mt-1">{card.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Quick links */}
        <motion.div
          variants={itemVariants}
          className="bg-white rounded-xl border border-brand-border shadow-sm p-6"
        >
          <h2 className="text-sm font-semibold text-ink mb-4">
            Quick Actions
          </h2>
          <div className="flex gap-3 flex-wrap">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="bg-amber text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-amber-dark transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default AdminDashboard;