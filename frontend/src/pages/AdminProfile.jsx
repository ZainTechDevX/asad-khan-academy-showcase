import { useEffect, useState } from "react";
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

function AdminProfile() {
  const token = localStorage.getItem("admin_access_token");
  const authHeader = { headers: { Authorization: `Bearer ${token}` } };

  const [form, setForm] = useState({ first_name: "", last_name: "", email: "", phone: "", city: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const [pwForm, setPwForm] = useState({ current_password: "", new_password: "", confirm_password: "" });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMessage, setPwMessage] = useState(null);
  const [pwError, setPwError] = useState(null);

  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_BASE_URL}/auth/profile/`, authHeader)
      .then((res) => {
        setForm({
          first_name: res.data.first_name || "",
          last_name: res.data.last_name || "",
          email: res.data.email || "",
          phone: res.data.phone || "",
          city: res.data.city || "",
        });
      })
      .catch(() => setError("Couldn't load profile."))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    setSaving(true);
    try {
      await axios.patch(`${import.meta.env.VITE_API_BASE_URL}/auth/profile/`, form, authHeader);
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err.response?.data?.email?.[0] || "Couldn't update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handlePwChange = (e) => setPwForm({ ...pwForm, [e.target.name]: e.target.value });

  const handlePwSave = async (e) => {
    e.preventDefault();
    setPwMessage(null);
    setPwError(null);

    if (pwForm.new_password !== pwForm.confirm_password) {
      setPwError("New passwords do not match.");
      return;
    }

    setPwSaving(true);
    try {
      await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/auth/profile/change-password/`,
        { current_password: pwForm.current_password, new_password: pwForm.new_password },
        authHeader
      );
      setPwMessage("Password updated successfully.");
      setPwForm({ current_password: "", new_password: "", confirm_password: "" });
    } catch (err) {
      setPwError(err.response?.data?.current_password?.[0] || "Couldn't update password.");
    } finally {
      setPwSaving(false);
    }
  };

  if (loading)
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <p className="text-gray-500 text-sm">Loading...</p>
      </div>
    );

  return (
    <div className="min-h-screen bg-paper px-4 py-10">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="max-w-lg mx-auto space-y-6"
      >
        <motion.h1 variants={itemVariants} className="font-heading text-2xl font-bold text-ink">
          My Profile
        </motion.h1>

        <motion.form
          variants={itemVariants}
          onSubmit={handleSave}
          className="bg-white rounded-xl border border-brand-border shadow-sm p-6 space-y-4"
        >
          <h2 className="text-sm font-semibold text-ink">Profile Information</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink mb-1">First Name</label>
              <input type="text" name="first_name" value={form.first_name} onChange={handleChange}
                className="w-full border border-brand-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent" />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">Last Name</label>
              <input type="text" name="last_name" value={form.last_name} onChange={handleChange}
                className="w-full border border-brand-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-ink mb-1">Email</label>
            <input type="email" name="email" value={form.email} onChange={handleChange}
              className="w-full border border-brand-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent" />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink mb-1">Phone</label>
            <input type="text" name="phone" value={form.phone} onChange={handleChange}
              className="w-full border border-brand-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent" />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink mb-1">City</label>
            <input type="text" name="city" value={form.city} onChange={handleChange}
              className="w-full border border-brand-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent" />
          </div>

          {message && <p className="text-green-600 text-sm">{message}</p>}
          {error && <p className="text-red-600 text-sm">{error}</p>}

          <button type="submit" disabled={saving}
            className="w-full bg-amber text-white rounded-lg py-2.5 text-sm font-semibold hover:bg-amber-dark transition-colors disabled:opacity-50">
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </motion.form>

        <motion.form
          variants={itemVariants}
          onSubmit={handlePwSave}
          className="bg-white rounded-xl border border-brand-border shadow-sm p-6 space-y-4"
        >
          <h2 className="text-sm font-semibold text-ink">Change Password</h2>

          <div>
            <label className="block text-sm font-medium text-ink mb-1">Current Password</label>
            <input type="password" name="current_password" value={pwForm.current_password} onChange={handlePwChange} required
              className="w-full border border-brand-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent" />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink mb-1">New Password</label>
            <input type="password" name="new_password" value={pwForm.new_password} onChange={handlePwChange} required minLength={8}
              className="w-full border border-brand-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent" />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink mb-1">Confirm New Password</label>
            <input type="password" name="confirm_password" value={pwForm.confirm_password} onChange={handlePwChange} required minLength={8}
              className="w-full border border-brand-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent" />
          </div>

          {pwMessage && <p className="text-green-600 text-sm">{pwMessage}</p>}
          {pwError && <p className="text-red-600 text-sm">{pwError}</p>}

          <button type="submit" disabled={pwSaving}
            className="w-full bg-amber text-white rounded-lg py-2.5 text-sm font-semibold hover:bg-amber-dark transition-colors disabled:opacity-50">
            {pwSaving ? "Updating..." : "Update Password"}
          </button>
        </motion.form>
      </motion.div>
    </div>
  );
}

export default AdminProfile;