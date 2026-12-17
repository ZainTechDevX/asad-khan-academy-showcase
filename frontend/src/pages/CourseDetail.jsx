import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import api from "../api/axios";

// Converts a normal YouTube/Vimeo link into an embeddable player URL.
// Falls back to returning the original url if the pattern isn't recognized
// (some video hosts already provide embeddable links directly).
function getEmbedUrl(url) {
  if (!url) return null;

  try {
    // YouTube: https://www.youtube.com/watch?v=VIDEO_ID
    const ytWatchMatch = url.match(/[?&]v=([^&]+)/);
    if (ytWatchMatch) {
      return `https://www.youtube.com/embed/${ytWatchMatch[1]}`;
    }

    // YouTube short link: https://youtu.be/VIDEO_ID
    const ytShortMatch = url.match(/youtu\.be\/([^?&]+)/);
    if (ytShortMatch) {
      return `https://www.youtube.com/embed/${ytShortMatch[1]}`;
    }

    // Already an embed link
    if (url.includes("youtube.com/embed/")) {
      return url;
    }

    // Vimeo: https://vimeo.com/VIDEO_ID
    const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
    if (vimeoMatch) {
      return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
    }

    // Already a vimeo player link
    if (url.includes("player.vimeo.com/video/")) {
      return url;
    }

    // Unknown host - just try the raw url as a last resort
    return url;
  } catch {
    return url;
  }
}

function CourseDetail() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [error, setError] = useState(null);
  const [notEnrolled, setNotEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [completedLessons, setCompletedLessons] = useState({});
  const [markingId, setMarkingId] = useState(null);
  const [enrolling, setEnrolling] = useState(false);
  const [playingLessonId, setPlayingLessonId] = useState(null);

  const loadCourse = () => {
    setLoading(true);
    setError(null);
    setNotEnrolled(false);
    api
      .get(`/courses/${id}/`)
      .then((res) => setCourse(res.data))
      .catch((err) => {
        if (err.response?.status === 403) {
          setNotEnrolled(true);
        } else {
          setError("Couldn't load this course.");
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCourse();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      await api.post("/enrollments/enroll/", { course: id });
      loadCourse();
    } catch (err) {
      alert("Couldn't enroll. Please try again.");
    } finally {
      setEnrolling(false);
    }
  };

  const handleComplete = async (lessonId) => {
    setMarkingId(lessonId);
    try {
      await api.post("/enrollments/lessons/complete/", { lesson_id: lessonId });
      setCompletedLessons((prev) => ({ ...prev, [lessonId]: true }));
    } catch (err) {
      alert("Couldn't mark lesson complete. Please try again.");
    } finally {
      setMarkingId(null);
    }
  };

  const togglePlay = (lessonId) => {
    setPlayingLessonId((prev) => (prev === lessonId ? null : lessonId));
  };

  if (loading)
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <p className="text-gray-500 text-sm">Loading...</p>
      </div>
    );

  return (
    <div className="min-h-screen bg-paper px-4 py-10">
      <div className="max-w-3xl mx-auto">
        <Link to="/" className="text-sm text-teal hover:underline">
          &larr; Back to courses
        </Link>

        {error && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-6 text-red-600 bg-red-50 border border-red-200 rounded-lg p-4"
          >
            {error}
          </motion.p>
        )}

        {notEnrolled && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="mt-6 bg-white border border-brand-border shadow-sm rounded-xl p-8 text-center"
          >
            <p className="text-gray-700 mb-4">
              Enroll in this course to view its content.
            </p>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleEnroll}
              disabled={enrolling}
              className="bg-amber text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-amber-dark transition-colors disabled:opacity-50"
            >
              {enrolling ? "Enrolling..." : "Enroll Now"}
            </motion.button>
          </motion.div>
        )}

        {course && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
          >
            <h1 className="font-heading text-2xl font-bold mt-6 mb-2 text-ink">
              {course.title}
            </h1>
            <p className="text-gray-600 mb-8">{course.description}</p>

            <motion.div
              className="space-y-4"
              initial="hidden"
              animate="show"
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.08 } },
              }}
            >
              {course.modules?.map((module) => (
                <motion.div
                  key={module.id}
                  variants={{
                    hidden: { opacity: 0, y: 16 },
                    show: { opacity: 1, y: 0 },
                  }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="bg-white rounded-xl border border-brand-border shadow-sm p-5"
                >
                  <h2 className="font-heading font-semibold text-ink mb-3">
                    {module.position}. {module.title}
                  </h2>
                  <ul className="space-y-3">
                    {module.lessons.map((lesson) => {
                      const isDone = completedLessons[lesson.id];
                      const isPlaying = playingLessonId === lesson.id;
                      const embedUrl = getEmbedUrl(lesson.video_url);

                      return (
                        <li key={lesson.id} className="text-sm text-gray-700">
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <span>{lesson.title}</span>
                            <div className="flex items-center gap-2">
                              {lesson.video_url ? (
                                <motion.button
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => togglePlay(lesson.id)}
                                  className="text-xs font-medium px-3 py-1 rounded-full bg-teal text-white hover:opacity-90 transition-opacity"
                                >
                                  {isPlaying ? "Hide Video" : "▶ Play"}
                                </motion.button>
                              ) : (
                                <span className="text-xs text-gray-400 italic">
                                  No video yet
                                </span>
                              )}
                              <motion.button
                                whileHover={!isDone ? { scale: 1.05 } : {}}
                                whileTap={!isDone ? { scale: 0.95 } : {}}
                                onClick={() => handleComplete(lesson.id)}
                                disabled={isDone || markingId === lesson.id}
                                className={`text-xs font-medium px-3 py-1 rounded-full ${
                                  isDone
                                    ? "bg-teal-light text-teal"
                                    : "bg-ink text-white hover:bg-gray-800 disabled:opacity-50"
                                }`}
                              >
                                {isDone
                                  ? "Completed ✓"
                                  : markingId === lesson.id
                                  ? "Saving..."
                                  : "Mark Complete"}
                              </motion.button>
                            </div>
                          </div>

                          <AnimatePresence>
                            {isPlaying && embedUrl && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.3, ease: "easeOut" }}
                                className="mt-3 aspect-video w-full overflow-hidden rounded-lg border border-brand-border"
                              >
                                <iframe
                                  src={embedUrl}
                                  title={lesson.title}
                                  className="w-full h-full"
                                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                  allowFullScreen
                                />
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </li>
                      );
                    })}
                  </ul>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default CourseDetail;