import { useRef, useState } from "react";
import { motion } from "motion/react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { setUserData } from "../redux/userSlice.js";
import {
  FaUserTie,
  FaBriefcase,
  FaFileUpload,
  FaMicrophoneAlt,
  FaChartLine,
} from "react-icons/fa";

const serverUrl =
  import.meta.env.VITE_SERVER_URL || "http://localhost:5000";

function Step1SetUp({ onStart }) {
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();

  const [role, setRole] = useState("");
  const [experience, setExperience] = useState("");
  const [mode, setMode] = useState("Technical Interview");
  const [resumeFile, setResumeFile] = useState(null);
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [resumeText, setResumeText] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisDone, setAnalysisDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setResumeFile(file);
    setAnalysisDone(false);
    setError("");
  };

  const handleUploadResume = async () => {
    if (!resumeFile || analyzing) return;

    const formData = new FormData();
    formData.append("resume", resumeFile);

    try {
      setError("");
      setAnalyzing(true);

      const result = await axios.post(
        `${serverUrl}/api/interview/resume`,
        formData,
        { withCredentials: true }
      );

      console.log(result.data);

      setRole(result.data.role || "");
      setExperience(result.data.experience || "");
      setProjects(result.data.projects || []);
      setSkills(result.data.skills || []);
      setResumeText(result.data.resumeText || "");
      setAnalysisDone(true);
    } catch (err) {
      console.error("Resume analysis error:", err);
      setError(
        err.response?.data?.message ||
          "Failed to analyze resume. Make sure you are signed in."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleStartInterview = async () => {
    if (!role.trim() || !experience.trim()) {
      setError("Please enter both role and experience.");
      return;
    }

    try {
      setError("");
      setLoading(true);

      const result = await axios.post(
        `${serverUrl}/api/interview/generate-questions`,
        {
          role: role.trim(),
          experience: experience.trim(),
          mode,
          projects,
          skills,
          resumeText,
        },
        { withCredentials: true }
      );

      console.log(result.data);

      if (userData) {
        dispatch(
          setUserData({ ...userData, credits: result.data.creditsLeft })
        );
      }

      onStart(result.data);
    } catch (err) {
      console.error("Start interview error:", err);
      setError(
        err.response?.data?.message ||
          "Failed to start interview. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="min-h-screen flex items-center justify-center bg-[#f3f3f3] px-4 py-10"
    >
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-lg border border-gray-200 overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Left Info Panel */}
        <motion.div
          initial={{ x: -60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="bg-gradient-to-br from-green-50 to-emerald-50 p-8 sm:p-10 flex flex-col justify-center"
        >
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
            Start Your AI Interview
          </h2>
          <p className="text-sm text-gray-600 mb-8 leading-relaxed">
            Practice real interview scenarios powered by AI. Improve
            communication, technical skills, and confidence.
          </p>

          <div className="space-y-4">
            {[
              {
                icon: <FaUserTie className="text-green-600" />,
                text: "Choose Role & Experience",
              },
              {
                icon: <FaMicrophoneAlt className="text-green-600" />,
                text: "Smart Voice Interview",
              },
              {
                icon: <FaChartLine className="text-green-600" />,
                text: "Performance Analytics",
              },
            ].map((item) => (
              <div
                key={item.text}
                className="bg-white/90 border border-green-100 rounded-xl px-4 py-3.5 flex items-center gap-3 shadow-xs text-sm font-medium text-gray-700"
              >
                {item.icon}
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right Setup Form */}
        <motion.div
          initial={{ x: 60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="p-8 sm:p-10 flex flex-col justify-center"
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Interview SetUp
          </h2>

          {/* Role Input */}
          <div className="relative mb-4">
            <FaUserTie className="absolute top-1/2 -translate-y-1/2 left-4 text-gray-400" />
            <input
              type="text"
              placeholder="Enter role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          {/* Experience Input */}
          <div className="relative mb-4">
            <FaBriefcase className="absolute top-1/2 -translate-y-1/2 left-4 text-gray-400" />
            <input
              type="text"
              placeholder="Experience (e.g. 2 years)"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          {/* Mode Select */}
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm mb-5 bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="Technical Interview">Technical Interview</option>
            <option value="HR Interview">HR Interview</option>
          </select>

          {/* Resume Upload Box */}
          {!analysisDone && (
            <div
              onClick={() => !resumeFile && fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-6 text-center mb-6 transition ${
                resumeFile
                  ? "border-green-400 bg-green-50/40"
                  : "border-gray-300 hover:border-green-500 cursor-pointer"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />

              <FaFileUpload size={26} className="text-green-600 mx-auto mb-2" />

              {!resumeFile ? (
                <p className="text-xs sm:text-sm text-gray-600">
                  Click to upload resume (PDF, Optional)
                </p>
              ) : (
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-700 truncate">
                    {resumeFile.name}
                  </p>

                  <div className="flex items-center justify-center gap-2 mt-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUploadResume();
                      }}
                      disabled={analyzing}
                      className="bg-slate-900 text-white px-5 py-2 rounded-lg text-xs font-medium hover:opacity-90 cursor-pointer disabled:opacity-60"
                    >
                      {analyzing ? "Analyzing..." : "Analyze Resume"}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="text-xs text-gray-500 hover:text-black underline cursor-pointer"
                    >
                      Change
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Resume Analysis Result */}
          {analysisDone && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-3 mb-6"
            >
              <h3 className="text-sm font-semibold text-gray-800">
                Resume Analysis Result
              </h3>

              {projects.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-600 mb-1">
                    Projects:
                  </p>
                  <ul className="list-disc list-inside text-xs text-gray-600 space-y-1">
                    {projects.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}

              {skills.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-600 mb-1.5">
                    Skills:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {skills.map((s, i) => (
                      <span
                        key={i}
                        className="bg-green-100 text-green-700 px-2.5 py-1 rounded-full text-xs font-medium"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {error && (
            <p className="text-xs text-red-500 text-center mb-3">{error}</p>
          )}

          {/* Start Interview Button */}
          <motion.button
            type="button"
            onClick={handleStartInterview}
            disabled={!role.trim() || !experience.trim() || loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`w-full py-3 rounded-full text-white font-medium text-sm transition-colors shadow-md cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
              role.trim() && experience.trim()
                ? "bg-emerald-600 hover:bg-emerald-700"
                : "bg-slate-600"
            }`}
          >
            {loading ? "Starting..." : "Start Interview"}
          </motion.button>
        </motion.div>
      </div>
    </motion.div>
  );
}

export default Step1SetUp;
