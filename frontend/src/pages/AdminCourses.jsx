import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";

const API_BASE = `${import.meta.env.VITE_API_BASE_URL}/courses/admin/`;
const LESSON_BASE = `${import.meta.env.VITE_API_BASE_URL}/courses/admin/lessons/`;
const MODULE_CREATE_BASE = `${import.meta.env.VITE_API_BASE_URL}/courses/admin/`; // + <course_id>/modules/
const LESSON_CREATE_BASE = `${import.meta.env.VITE_API_BASE_URL}/courses/admin/modules/`; // + <module_id>/lessons/
const MODULE_DETAIL_BASE = `${import.meta.env.VITE_API_BASE_URL}/courses/admin/modules/`; // + <module_id>/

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

function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    description: "",
    is_published: false,
  });
  const [formError, setFormError] = useState(null);

  const [expandedCourseId, setExpandedCourseId] = useState(null);
  const [editingLessonId, setEditingLessonId] = useState(null);
  const [videoUrlInput, setVideoUrlInput] = useState("");
  const [lessonTitleInput, setLessonTitleInput] = useState("");
  const [lessonError, setLessonError] = useState(null);
  const [savingLesson, setSavingLesson] = useState(false);

  const [editingModuleId, setEditingModuleId] = useState(null);
  const [moduleTitleInput, setModuleTitleInput] = useState("");

  // --- Add Module state ---
  const [addingModuleForCourseId, setAddingModuleForCourseId] = useState(null);
  const [moduleFormData, setModuleFormData] = useState({ title: "", description: "" });
  const [moduleFormError, setModuleFormError] = useState(null);
  const [savingModule, setSavingModule] = useState(false);

  // --- Edit/Delete Module state ---
  const [editingModuleId, setEditingModuleId] = useState(null);
  const [moduleEditFormData, setModuleEditFormData] = useState({ title: "", description: "" });
  const [moduleEditError, setModuleEditError] = useState(null);
  const [savingModuleEdit, setSavingModuleEdit] = useState(false);

  // --- Add Lesson state ---
  const [addingLessonForModuleId, setAddingLessonForModuleId] = useState(null);
  const [lessonFormData, setLessonFormData] = useState({
    title: "",
    description: "",
    video_url: "",
  });
  const [lessonFormError, setLessonFormError] = useState(null);
  const [savingNewLesson, setSavingNewLesson] = useState(false);

  const loadCourses = () => {
    setLoading(true);
    axios
      .get(API_BASE, { headers: getAuthHeaders() })
      .then((res) => setCourses(res.data))
      .catch(() => setError("Couldn't load courses."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setFormData({ title: "", slug: "", description: "", is_published: false });
    setFormError(null);
    setShowForm(true);
  };

  const openEditForm = (course) => {
    setEditingId(course.id);
    setFormData({
      title: course.title,
      slug: course.slug,
      description: course.description,
      is_published: course.is_published,
    });
    setFormError(null);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    try {
      if (editingId) {
        await axios.patch(`${API_BASE}${editingId}/`, formData, {
          headers: getAuthHeaders(),
        });
      } else {
        await axios.post(API_BASE, formData, { headers: getAuthHeaders() });
      }
      setShowForm(false);
      loadCourses();
    } catch (err) {
      setFormError("Couldn't save. Please check the fields (slug must be unique).");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this course?")) return;
    try {
      await axios.delete(`${API_BASE}${id}/`, { headers: getAuthHeaders() });
      loadCourses();
    } catch {
      alert("Couldn't delete this course.");
    }
  };

  const toggleExpand = (courseId) => {
    setExpandedCourseId(expandedCourseId === courseId ? null : courseId);
    setEditingLessonId(null);
    setLessonError(null);
    setAddingModuleForCourseId(null);
    setAddingLessonForModuleId(null);
    setEditingModuleId(null);
  };

  const openLessonEdit = (lesson) => {
    setEditingLessonId(lesson.id);
    setVideoUrlInput(lesson.video_url || "");
    setLessonTitleInput(lesson.title);
    setLessonError(null);
  };

  const cancelLessonEdit = () => {
    setEditingLessonId(null);
    setVideoUrlInput("");
    setLessonError(null);
  };

  const saveLessonVideo = async (lessonId) => {
    setSavingLesson(true);
    setLessonError(null);
    try {
      await axios.patch(
        `${LESSON_BASE}${lessonId}/`,
        { title: lessonTitleInput, video_url: videoUrlInput },
        { headers: getAuthHeaders() }
      );
      setEditingLessonId(null);
      setVideoUrlInput("");
      loadCourses();
    } catch (err) {
      setLessonError("Couldn't save the video link. Please check the URL.");
    } finally {
      setSavingLesson(false);
    }
  };
  const saveModuleTitle = async (id) => {
    if (!moduleTitleInput.trim()) return;
    try {
      await axios.patch(
        `${API_BASE}modules/${id}/`,
        { title: moduleTitleInput.trim() },
        { headers: getAuthHeaders() }
      );
      setEditingModuleId(null);
      loadCourses();
    } catch {
      alert("Couldn't update this module.");
    }
  };

  const handleDeleteModule = async (id) => {
    if (!window.confirm("Delete this module and all its lessons?")) return;
    try {
      await axios.delete(`${API_BASE}modules/${id}/`, { headers: getAuthHeaders() });
      loadCourses();
    } catch {
      alert("Couldn't delete this module.");
    }
  };


  // --- Add Module handlers ---
  const openAddModuleForm = (courseId) => {
    setAddingModuleForCourseId(courseId);
    setModuleFormData({ title: "", description: "" });
    setModuleFormError(null);
    setAddingLessonForModuleId(null);
    setEditingModuleId(null);
  };

  const cancelAddModuleForm = () => {
    setAddingModuleForCourseId(null);
    setModuleFormData({ title: "", description: "" });
    setModuleFormError(null);
  };

  const handleAddModuleSubmit = async (e, courseId) => {
    e.preventDefault();
    if (!moduleFormData.title.trim()) {
      setModuleFormError("Title is required.");
      return;
    }
    setSavingModule(true);
    setModuleFormError(null);
    try {
      await axios.post(
        `${MODULE_CREATE_BASE}${courseId}/modules/`,
        moduleFormData,
        { headers: getAuthHeaders() }
      );
      setAddingModuleForCourseId(null);
      setModuleFormData({ title: "", description: "" });
      loadCourses();
    } catch (err) {
      setModuleFormError("Couldn't create the module. Please check the fields.");
    } finally {
      setSavingModule(false);
    }
  };

  // --- Edit Module handlers ---
  const openEditModuleForm = (module) => {
    setEditingModuleId(module.id);
    setModuleEditFormData({
      title: module.title,
      description: module.description || "",
    });
    setModuleEditError(null);
    setAddingModuleForCourseId(null);
    setAddingLessonForModuleId(null);
  };

  const cancelEditModuleForm = () => {
    setEditingModuleId(null);
    setModuleEditFormData({ title: "", description: "" });
    setModuleEditError(null);
  };

  const handleEditModuleSubmit = async (e, moduleId) => {
    e.preventDefault();
    if (!moduleEditFormData.title.trim()) {
      setModuleEditError("Title is required.");
      return;
    }
    setSavingModuleEdit(true);
    setModuleEditError(null);
    try {
      await axios.patch(
        `${MODULE_DETAIL_BASE}${moduleId}/`,
        moduleEditFormData,
        { headers: getAuthHeaders() }
      );
      setEditingModuleId(null);
      setModuleEditFormData({ title: "", description: "" });
      loadCourses();
    } catch (err) {
      setModuleEditError("Couldn't save the module. Please check the fields.");
    } finally {
      setSavingModuleEdit(false);
    }
  };

  const handleDeleteModule = async (moduleId) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this module? Its lessons will be deleted too."
      )
    )
      return;
    try {
      await axios.delete(`${MODULE_DETAIL_BASE}${moduleId}/`, {
        headers: getAuthHeaders(),
      });
      loadCourses();
    } catch {
      alert("Couldn't delete this module.");
    }
  };

  // --- Add Lesson handlers ---
  const openAddLessonForm = (moduleId) => {
    setAddingLessonForModuleId(moduleId);
    setLessonFormData({ title: "", description: "", video_url: "" });
    setLessonFormError(null);
    setAddingModuleForCourseId(null);
    setEditingModuleId(null);
  };

  const cancelAddLessonForm = () => {
    setAddingLessonForModuleId(null);
    setLessonFormData({ title: "", description: "", video_url: "" });
    setLessonFormError(null);
  };

  const handleAddLessonSubmit = async (e, moduleId) => {
    e.preventDefault();
    if (!lessonFormData.title.trim()) {
      setLessonFormError("Title is required.");
      return;
    }
    setSavingNewLesson(true);
    setLessonFormError(null);
    try {
      await axios.post(
        `${LESSON_CREATE_BASE}${moduleId}/lessons/`,
        lessonFormData,
        { headers: getAuthHeaders() }
      );
      setAddingLessonForModuleId(null);
      setLessonFormData({ title: "", description: "", video_url: "" });
      loadCourses();
    } catch (err) {
      setLessonFormError("Couldn't create the lesson. Please check the fields.");
    } finally {
      setSavingNewLesson(false);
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
            <h1 className="font-heading text-2xl font-bold text-ink">Manage Courses</h1>
            <p className="text-sm text-gray-500 mt-1">Create, edit, and organize your courses</p>
          </div>
          <div className="flex gap-4 items-center">
            <button
              onClick={openAddForm}
              className="bg-amber text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-amber-dark transition-colors"
            >
              + Add New Course
            </button>
            <Link to="/admin/dashboard" className="text-sm text-teal hover:underline">
              &larr; Back to Dashboard
            </Link>
          </div>
        </motion.div>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-xl border border-brand-border shadow-sm p-6 mb-8 space-y-4"
          >
            <h2 className="font-heading font-semibold text-ink">
              {editingId ? "Edit Course" : "Add New Course"}
            </h2>
            <input
              type="text"
              placeholder="Title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              className="w-full border border-brand-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent"
            />
            <input
              type="text"
              placeholder="Slug (e.g. my-new-course)"
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              required
              className="w-full border border-brand-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent"
            />
            <textarea
              placeholder="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full border border-brand-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent"
            />
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={formData.is_published}
                onChange={(e) =>
                  setFormData({ ...formData, is_published: e.target.checked })
                }
              />
              Published
            </label>
            {formError && <p className="text-red-600 text-sm">{formError}</p>}
            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-amber text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-amber-dark transition-colors"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-sm text-gray-600 px-4 py-2"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="space-y-4">
          {courses.map((course) => (
            <motion.div
              key={course.id}
              variants={itemVariants}
              className="bg-white rounded-xl border border-brand-border shadow-sm p-6"
            >
              <div className="flex justify-between items-center flex-wrap gap-3">
                <div>
                  <h2 className="font-heading text-lg font-semibold text-ink">{course.title}</h2>
                  <p className="text-sm text-gray-500">
                    {course.modules?.length || 0} modules &middot;{" "}
                    <span
                      className={course.is_published ? "text-teal font-medium" : "text-amber-dark font-medium"}
                    >
                      {course.is_published ? "Published" : "Draft"}
                    </span>
                  </p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => toggleExpand(course.id)}
                    className="text-sm text-teal hover:underline"
                  >
                    {expandedCourseId === course.id ? "Hide Lessons" : "Manage Lessons"}
                  </button>
                  <button
                    onClick={() => openEditForm(course)}
                    className="text-sm text-teal hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(course.id)}
                    className="text-sm text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {expandedCourseId === course.id && (
                <div className="mt-6 border-t border-brand-border pt-4 space-y-4">
                  {course.modules?.map((module) => (
                    <div key={module.id}>
<<<<<<< HEAD
                      <div className="flex justify-between items-center mb-2 gap-3">
                        {editingModuleId === module.id ? (
                          <input
                            type="text"
                            value={moduleTitleInput}
                            onChange={(e) => setModuleTitleInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") saveModuleTitle(module.id);
                              if (e.key === "Escape") setEditingModuleId(null);
                            }}
                            autoFocus
                            className="flex-1 border border-brand-border rounded-lg px-3 py-1.5 text-sm bg-white"
                          />
                        ) : (
                          <h3 className="font-semibold text-sm text-ink">
                            {module.position}. {module.title}
                          </h3>
                        )}
                        <div className="flex gap-3">
                          {editingModuleId === module.id ? (
                            <>
                              <button onClick={() => saveModuleTitle(module.id)} className="text-teal hover:underline text-xs">
                                Save
                              </button>
                              <button onClick={() => setEditingModuleId(null)} className="text-gray-600 text-xs">
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => {
                                  setEditingModuleId(module.id);
                                  setModuleTitleInput(module.title);
                                }}
                                className="text-teal hover:underline text-xs"
                              >
                                Edit
                              </button>
                              <button onClick={() => handleDeleteModule(module.id)} className="text-red-600 hover:underline text-xs">
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </div>
=======
                      {editingModuleId === module.id ? (
                        <form
                          onSubmit={(e) => handleEditModuleSubmit(e, module.id)}
                          className="border border-brand-border rounded-lg p-3 space-y-2 bg-teal-light mb-2"
                        >
                          <input
                            type="text"
                            placeholder="Module title"
                            value={moduleEditFormData.title}
                            onChange={(e) =>
                              setModuleEditFormData({
                                ...moduleEditFormData,
                                title: e.target.value,
                              })
                            }
                            required
                            className="w-full border border-brand-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent bg-white"
                          />
                          <textarea
                            placeholder="Description (optional)"
                            value={moduleEditFormData.description}
                            onChange={(e) =>
                              setModuleEditFormData({
                                ...moduleEditFormData,
                                description: e.target.value,
                              })
                            }
                            rows={2}
                            className="w-full border border-brand-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent bg-white"
                          />
                          {moduleEditError && (
                            <p className="text-red-600 text-xs">{moduleEditError}</p>
                          )}
                          <div className="flex gap-3">
                            <button
                              type="submit"
                              disabled={savingModuleEdit}
                              className="bg-amber text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-amber-dark transition-colors disabled:opacity-50"
                            >
                              {savingModuleEdit ? "Saving..." : "Save"}
                            </button>
                            <button
                              type="button"
                              onClick={cancelEditModuleForm}
                              className="text-xs text-gray-600 px-3 py-1.5"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="flex justify-between items-center mb-2">
                          <h3 className="font-semibold text-sm text-ink">
                            {module.position}. {module.title}
                          </h3>
                          <div className="flex gap-3">
                            <button
                              onClick={() => openEditModuleForm(module)}
                              className="text-xs text-teal hover:underline"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteModule(module.id)}
                              className="text-xs text-red-600 hover:underline"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      )}
>>>>>>> dcab0faa0b035e5daeb5d27201af45a64c421eb3
                      <div className="space-y-2 pl-4">
                        {module.lessons.map((lesson) => (
                          <div
                            key={lesson.id}
                            className="border border-brand-border rounded-lg p-3 text-sm bg-paper"
                          >
                            <div className="flex justify-between items-center">
                              <span className="text-gray-700">{lesson.title}</span>
                              {editingLessonId !== lesson.id && (
                                <button
                                  onClick={() => openLessonEdit(lesson)}
                                  className="text-teal hover:underline text-xs"
                                >
                                  {lesson.video_url ? "Edit Video Link" : "Add Video Link"}
                                </button>
                              )}
                            </div>

                            {lesson.video_url && editingLessonId !== lesson.id && (
                              <p className="text-xs text-gray-400 mt-1 truncate">
                                {lesson.video_url}
                              </p>
                            )}

                            {editingLessonId === lesson.id && (
                              <div className="mt-2 space-y-2">
                                <input
                                  type="text"
                                  placeholder="Lesson name"
                                  value={lessonTitleInput}
                                  onChange={(e) => setLessonTitleInput(e.target.value)}
                                  onKeyDown={(e) => e.key === "Enter" && saveLessonVideo(lesson.id)}
                                  className="w-full border border-brand-border rounded-lg px-3 py-1.5 text-sm bg-white"
                                />
                                <input
                                  type="text"
                                  placeholder="https://youtube.com/watch?v=..."
                                  value={videoUrlInput}
                                  onChange={(e) => setVideoUrlInput(e.target.value)}
                                  onKeyDown={(e) => e.key === "Enter" && saveLessonVideo(lesson.id)}
                                  className="w-full border border-brand-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent bg-white"
                                />
                                {lessonError && (
                                  <p className="text-red-600 text-xs">{lessonError}</p>
                                )}
                                <div className="flex gap-3">
                                  <button
                                    onClick={() => saveLessonVideo(lesson.id)}
                                    disabled={savingLesson}
                                    className="bg-amber text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-amber-dark transition-colors disabled:opacity-50"
                                  >
                                    {savingLesson ? "Saving..." : "Save"}
                                  </button>
                                  <button
                                    onClick={cancelLessonEdit}
                                    className="text-xs text-gray-600 px-3 py-1.5"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}

                        {/* --- Add Lesson button / form for this module --- */}
                        {addingLessonForModuleId === module.id ? (
                          <form
                            onSubmit={(e) => handleAddLessonSubmit(e, module.id)}
                            className="border border-brand-border rounded-lg p-3 space-y-2 bg-teal-light"
                          >
                            <input
                              type="text"
                              placeholder="Lesson title"
                              value={lessonFormData.title}
                              onChange={(e) =>
                                setLessonFormData({ ...lessonFormData, title: e.target.value })
                              }
                              required
                              className="w-full border border-brand-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent bg-white"
                            />
                            <textarea
                              placeholder="Description (optional)"
                              value={lessonFormData.description}
                              onChange={(e) =>
                                setLessonFormData({
                                  ...lessonFormData,
                                  description: e.target.value,
                                })
                              }
                              rows={2}
                              className="w-full border border-brand-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent bg-white"
                            />
                            <input
                              type="text"
                              placeholder="https://youtube.com/watch?v=... (video link)"
                              value={lessonFormData.video_url}
                              onChange={(e) =>
                                setLessonFormData({
                                  ...lessonFormData,
                                  video_url: e.target.value,
                                })
                              }
                              className="w-full border border-brand-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent bg-white"
                            />
                            {lessonFormError && (
                              <p className="text-red-600 text-xs">{lessonFormError}</p>
                            )}
                            <div className="flex gap-3">
                              <button
                                type="submit"
                                disabled={savingNewLesson}
                                className="bg-amber text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-amber-dark transition-colors disabled:opacity-50"
                              >
                                {savingNewLesson ? "Saving..." : "Save Lesson"}
                              </button>
                              <button
                                type="button"
                                onClick={cancelAddLessonForm}
                                className="text-xs text-gray-600 px-3 py-1.5"
                              >
                                Cancel
                              </button>
                            </div>
                          </form>
                        ) : (
                          <button
                            onClick={() => openAddLessonForm(module.id)}
                            className="text-xs text-teal hover:underline mt-1"
                          >
                            + Add Lesson
                          </button>
                        )}
                      </div>
                    </div>
                  ))}

                  {/* --- Add Module button / form for this course --- */}
                  <div className="pt-2 border-t border-brand-border">
                    {addingModuleForCourseId === course.id ? (
                      <form
                        onSubmit={(e) => handleAddModuleSubmit(e, course.id)}
                        className="border border-brand-border rounded-lg p-3 space-y-2 bg-teal-light mt-3"
                      >
                        <input
                          type="text"
                          placeholder="Module title"
                          value={moduleFormData.title}
                          onChange={(e) =>
                            setModuleFormData({ ...moduleFormData, title: e.target.value })
                          }
                          required
                          className="w-full border border-brand-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent bg-white"
                        />
                        <textarea
                          placeholder="Description (optional)"
                          value={moduleFormData.description}
                          onChange={(e) =>
                            setModuleFormData({
                              ...moduleFormData,
                              description: e.target.value,
                            })
                          }
                          rows={2}
                          className="w-full border border-brand-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent bg-white"
                        />
                        {moduleFormError && (
                          <p className="text-red-600 text-xs">{moduleFormError}</p>
                        )}
                        <div className="flex gap-3">
                          <button
                            type="submit"
                            disabled={savingModule}
                            className="bg-amber text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-amber-dark transition-colors disabled:opacity-50"
                          >
                            {savingModule ? "Saving..." : "Save Module"}
                          </button>
                          <button
                            type="button"
                            onClick={cancelAddModuleForm}
                            className="text-xs text-gray-600 px-3 py-1.5"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button
                        onClick={() => openAddModuleForm(course.id)}
                        className="text-sm text-teal hover:underline mt-2"
                      >
                        + Add Module
                      </button>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

export default AdminCourses;
