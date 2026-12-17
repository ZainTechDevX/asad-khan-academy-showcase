import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";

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

function AdminEnrollments() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("admin_access_token");
    axios
      .get(`${import.meta.env.VITE_API_BASE_URL}/auth/admin/enrollments/`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setEnrollments(res.data))
      .catch(() => setError("Couldn't load enrollments."))
      .finally(() => setLoading(false));
  }, []);

  const changeEnrollment = async (id, method) => {
    if (method === "delete" && !window.confirm("Remove this enrollment?")) return;
    const token = localStorage.getItem("admin_access_token");
    try {
      const res = await axios({
        method,
        url: `${import.meta.env.VITE_API_BASE_URL}/auth/admin/enrollments/${id}/`,
        headers: { Authorization: `Bearer ${token}` },
      });
      setEnrollments((list) =>
        method === "delete"
          ? list.filter((e) => e.id !== id)
          : list.map((e) => (e.id === id ? res.data : e))
      );
    } catch {
      alert("Action failed.");
    }
  };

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

  return (
    <div className="min-h-screen bg-paper px-4 py-10">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="max-w-5xl mx-auto"
      >
        <motion.div
          variants={itemVariants}
          className="flex justify-between items-center mb-8 flex-wrap gap-3"
        >
          <div>
            <h1 className="font-heading text-2xl font-bold text-ink">Manage Enrollments</h1>
            <p className="text-sm text-gray-500 mt-1">Track which students are enrolled in which courses</p>
          </div>
          <Link to="/admin/dashboard" className="text-sm text-teal hover:underline">
            &larr; Back to Dashboard
          </Link>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="overflow-x-auto bg-white rounded-xl border border-brand-border shadow-sm"
        >
          <table className="w-full text-sm text-left">
            <thead className="bg-teal-light text-ink">
              <tr>
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Course</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Enrolled On</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {enrollments.map((enr) => (
                <tr key={enr.id} className="border-t border-brand-border hover:bg-paper/60">
                  <td className="px-4 py-3 text-ink">{enr.user_name || "-"}</td>
                  <td className="px-4 py-3 text-gray-700">{enr.user_email}</td>
                  <td className="px-4 py-3 text-gray-700">{enr.course_title}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded-full ${enr.status === "active"
                          ? "bg-teal-light text-teal"
                          : "bg-gray-100 text-gray-700"
                        }`}
                    >
                      {enr.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {new Date(enr.enrolled_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <button onClick={() => changeEnrollment(enr.id, "patch")} className="text-teal hover:underline text-xs mr-3">
                      {enr.status === "cancelled" ? "Unblock" : "Block"}
                    </button>
                    <button onClick={() => changeEnrollment(enr.id, "delete")} className="text-red-600 hover:underline text-xs">
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default AdminEnrollments;