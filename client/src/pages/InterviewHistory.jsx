import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "motion/react";
import { FaArrowLeft } from "react-icons/fa";

const serverUrl =
  import.meta.env.VITE_SERVER_URL || "http://localhost:5000";

function InterviewHistory() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const getMyInterviews = async () => {
      try {
        const result = await axios.get(
          `${serverUrl}/api/interview/get-interview`,
          { withCredentials: true }
        );
        setInterviews(result.data || []);
      } catch (err) {
        console.error("Failed to fetch interview history:", err);
        setError(
          err.response?.data?.message || "Failed to load interview history."
        );
      } finally {
        setLoading(false);
      }
    };

    getMyInterviews();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gradient-to-br from-emerald-50/60 via-white to-teal-50/60 px-4 sm:px-6 py-10"
    >
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-start gap-4 mb-8"
        >
          <motion.button
            type="button"
            onClick={() => navigate("/")}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            aria-label="Back to home"
            className="w-10 h-10 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-700 hover:bg-gray-50 shadow-xs shrink-0 cursor-pointer"
          >
            <FaArrowLeft size={14} />
          </motion.button>

          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              Interview History
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Track your past interviews and performance reports
            </p>
          </div>
        </motion.div>

        {/* Loading / Error / Empty / List */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center text-sm text-gray-500 shadow-xs">
            Loading interview history...
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl border border-red-200 p-8 text-center text-sm text-red-500 shadow-xs">
            {error}
          </div>
        ) : interviews.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="bg-white rounded-2xl border border-gray-200 p-10 text-center shadow-xs"
          >
            <p className="text-sm text-gray-500 mb-4">
              You have not taken any interviews yet.
            </p>
            <motion.button
              type="button"
              onClick={() => navigate("/interview")}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium cursor-pointer"
            >
              Start Your First Interview
            </motion.button>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {interviews.map((item, index) => {
              const isCompleted = item.status === "completed";
              const formattedDate = item.createdAt
                ? new Date(item.createdAt).toLocaleDateString("en-GB")
                : "";

              return (
                <motion.div
                  key={item._id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: index * 0.06 }}
                  whileHover={{ scale: 1.015, y: -2 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => navigate(`/report/${item._id}`)}
                  className="bg-white rounded-2xl border border-gray-200 px-6 py-5 shadow-xs hover:shadow-md transition-shadow duration-300 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <h2 className="text-base sm:text-lg font-semibold text-gray-900">
                      {item.role}
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-500 mt-1">
                      {item.experience} • {item.mode}
                    </p>
                    <p className="text-xs text-gray-400 mt-1.5">
                      {formattedDate}
                    </p>
                  </div>

                  <div className="flex items-center gap-6 self-end sm:self-center">
                    <div className="text-right">
                      <p className="text-base font-bold text-emerald-600">
                        {item.finalScore ?? 0}/10
                      </p>
                      <p className="text-[11px] text-gray-400">
                        Overall Score
                      </p>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        isCompleted
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default InterviewHistory;
