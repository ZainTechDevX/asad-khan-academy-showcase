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

function AdminLeads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("admin_access_token");
    axios
      .get(`${import.meta.env.VITE_API_BASE_URL}/auth/admin/leads/`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setLeads(res.data))
      .catch(() => setError("Couldn't load leads."))
      .finally(() => setLoading(false));
  }, []);
  const deleteLead = async (id) => {
    if (!window.confirm("Delete this lead?")) return;
    const token = localStorage.getItem("admin_access_token");
    try {
      await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/auth/admin/leads/${id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setLeads((list) => list.filter((l) => l.id !== id));
    } catch {
      alert("Couldn't delete this lead.");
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
            <h1 className="font-heading text-2xl font-bold text-ink">Manage Leads</h1>
            <p className="text-sm text-gray-500 mt-1">Prospective students who showed interest</p>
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
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Phone</th>
                <th className="px-4 py-3 font-semibold">City</th>
                <th className="px-4 py-3 font-semibold">Source</th>
                <th className="px-4 py-3 font-semibold">Interested Course</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id} className="border-t border-brand-border hover:bg-paper/60">
                  <td className="px-4 py-3 text-ink">{lead.full_name}</td>
                  <td className="px-4 py-3 text-gray-700">{lead.email}</td>
                  <td className="px-4 py-3 text-gray-700">{lead.phone || "-"}</td>
                  <td className="px-4 py-3 text-gray-700">{lead.city || "-"}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-medium px-2 py-1 rounded-full bg-amber/10 text-amber-dark">
                      {lead.source}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {lead.interested_course ? `Course #${lead.interested_course}` : "-"}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {new Date(lead.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => deleteLead(lead.id)} className="text-red-600 hover:underline text-xs">
                      Delete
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

export default AdminLeads;