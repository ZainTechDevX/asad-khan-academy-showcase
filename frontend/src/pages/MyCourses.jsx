import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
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

function MyCourses() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get("/enrollments/my-courses/")
      .then((res) => setEnrollments(res.data))
      .catch(() => setError("Couldn't load your courses."))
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
    <div className="min-h-screen bg-paper px-4 py-10">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="max-w-3xl mx-auto"
      >
        <motion.h1 variants={itemVariants} className="font-heading text-2xl font-bold mb-8 text-ink">
          My Courses
        </motion.h1>

        {enrollments.length === 0 ? (
          <motion.div
            variants={itemVariants}
            className="bg-white rounded-xl border border-brand-border shadow-sm p-8 text-center"
          >
            <p className="text-gray-600">
              You haven't enrolled in any courses yet.{" "}
              <Link to="/" className="text-teal font-medium hover:underline">
                Browse courses
              </Link>
            </p>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {enrollments.map((enrollment) => (
              <motion.div key={enrollment.id} variants={itemVariants}>
                <Link
                  to={`/courses/${enrollment.course}`}
                  className="block bg-white rounded-xl border border-brand-border shadow-sm p-5 hover:shadow-md hover:border-amber transition-all"
                >
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h2 className="font-heading text-lg font-semibold text-ink">
                      Course #{enrollment.course}
                    </h2>
                    <span className="text-xs font-medium px-3 py-1 rounded-full bg-teal-light text-teal">
                      {enrollment.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    Enrolled: {new Date(enrollment.enrolled_at).toLocaleDateString()}
                  </p>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}

export default MyCourses;