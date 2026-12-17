import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/axios";

function CourseList() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get("/courses/")
      .then((res) => setCourses(res.data))
      .catch(() => setError("Couldn't load courses. Is the server running?"))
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

  return (
    <div className="bg-paper min-h-screen">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="bg-ink px-4 py-20"
      >
        <div className="max-w-5xl mx-auto">
          <span className="inline-block text-xs font-semibold tracking-wide uppercase text-teal-light bg-white/10 px-3 py-1 rounded-full mb-4">
            Asad Khan Academy
          </span>
          <h1 className="font-heading text-3xl md:text-4xl font-bold text-white mb-3 max-w-2xl">
            Learn Meta Ads the way agencies actually run them
          </h1>
          <p className="text-gray-300 max-w-xl">
            Hands-on Facebook and Instagram advertising courses, taught step by step.
          </p>
        </div>
      </motion.div>

      {/* Course grid */}
      <div className="max-w-5xl mx-auto px-4 py-14">
        <h2 className="font-heading text-xl font-bold text-ink mb-6">Our Courses</h2>
        <motion.div
          className="grid gap-6 sm:grid-cols-2"
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.1 } },
          }}
        >
          {courses.map((course) => (
            <motion.div
              key={course.id}
              variants={{
                hidden: { opacity: 0, y: 20 },
                show: { opacity: 1, y: 0 },
              }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              whileHover={{ y: -4 }}
            >
              <Link
                to={`/courses/${course.id}`}
                className="block bg-white rounded-xl border border-brand-border shadow-sm p-6 hover:shadow-md hover:border-amber transition-all"
              >
                <h3 className="font-heading text-xl font-semibold text-ink mb-2">
                  {course.title}
                </h3>
                <p className="text-gray-600 text-sm line-clamp-3">
                  {course.description}
                </p>
                <span className="inline-block mt-4 text-sm font-semibold text-teal">
                  View course &rarr;
                </span>
              </Link>
            </motion.div>
          ))}
        </motion.div>

        {courses.length === 0 && (
          <p className="text-gray-500 text-sm">No courses available yet.</p>
        )}
      </div>
    </div>
  );
}

export default CourseList;