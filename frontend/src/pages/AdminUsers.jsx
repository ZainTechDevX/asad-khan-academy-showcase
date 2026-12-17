import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";

const USERS_BASE = `${import.meta.env.VITE_API_BASE_URL}/auth/admin/users/`;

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

function getAuthHeaders() {
  const token = localStorage.getItem("admin_access_token");
  return { Authorization: `Bearer ${token}` };
}

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionErrorId, setActionErrorId] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [blockingId, setBlockingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const loadUsers = () => {
    setLoading(true);
    axios
      .get(USERS_BASE, { headers: getAuthHeaders() })
      .then((res) => setUsers(res.data))
      .catch(() => setError("Couldn't load users."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleToggleBlock = async (user) => {
    const action = user.is_active ? "block" : "unblock";
    if (
      !window.confirm(
        `Are you sure you want to ${action} ${user.email}? ${
          user.is_active
            ? "They will not be able to log in, and this email can never be used to register again."
            : "They will be able to log in again."
        }`
      )
    ) {
      return;
    }

    setBlockingId(user.id);
    setActionErrorId(null);
    setActionError(null);
    try {
      await axios.patch(
        `${USERS_BASE}${user.id}/block/`,
        {},
        { headers: getAuthHeaders() }
      );
      loadUsers();
    } catch (err) {
      setActionErrorId(user.id);
      setActionError(
        err.response?.data?.detail || `Couldn't ${action} this user.`
      );
    } finally {
      setBlockingId(null);
    }
  };

  const handleDelete = async (user) => {
    if (
      !window.confirm(
        `Are you sure you want to permanently delete ${user.email}? This cannot be undone, and their email will become available for registration again.`
      )
    ) {
      return;
    }

    setDeletingId(user.id);
    setActionErrorId(null);
    setActionError(null);
    try {
      await axios.delete(`${USERS_BASE}${user.id}/`, {
        headers: getAuthHeaders(),
      });
      loadUsers();
    } catch (err) {
      setActionErrorId(user.id);
      setActionError(err.response?.data?.detail || "Couldn't delete this user.");
    } finally {
      setDeletingId(null);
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
        className="max-w-6xl mx-auto"
      >
        <motion.div
          variants={itemVariants}
          className="flex justify-between items-center mb-8 flex-wrap gap-3"
        >
          <div>
            <h1 className="font-heading text-2xl font-bold text-ink">Manage Users</h1>
            <p className="text-sm text-gray-500 mt-1">View, block, or remove platform users</p>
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
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Joined</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t border-brand-border align-top hover:bg-paper/60">
                  <td className="px-4 py-3 text-ink">
                    {user.first_name} {user.last_name}
                  </td>
                  <td className="px-4 py-3 text-gray-700">{user.email}</td>
                  <td className="px-4 py-3 text-gray-700">{user.phone || "-"}</td>
                  <td className="px-4 py-3 text-gray-700">{user.city || "-"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded-full ${
                        user.role === "admin"
                          ? "bg-amber/10 text-amber-dark"
                          : "bg-teal-light text-teal"
                      }`}
                    >
                      {user.role || "student"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {new Date(user.date_joined).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        user.is_active
                          ? "text-teal font-medium"
                          : "text-red-600 font-medium"
                      }
                    >
                      {user.is_active ? "Active" : "Blocked"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1.5 items-start">
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleToggleBlock(user)}
                          disabled={blockingId === user.id}
                          className={`text-xs font-medium hover:underline disabled:opacity-50 ${
                            user.is_active ? "text-amber-dark" : "text-teal"
                          }`}
                        >
                          {blockingId === user.id
                            ? "Saving..."
                            : user.is_active
                            ? "Block"
                            : "Unblock"}
                        </button>
                        <button
                          onClick={() => handleDelete(user)}
                          disabled={deletingId === user.id}
                          className="text-xs font-medium text-red-600 hover:underline disabled:opacity-50"
                        >
                          {deletingId === user.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                      {actionErrorId === user.id && (
                        <p className="text-xs text-red-600">{actionError}</p>
                      )}
                    </div>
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

export default AdminUsers;