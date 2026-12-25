import { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { HiSparkles } from "react-icons/hi";
import {
  BsRobot,
  BsMic,
  BsClock,
  BsBarChart,
  BsFileEarmarkText,
} from "react-icons/bs";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/footer.jsx";
import AuthModel from "../components/AuthModel.jsx";
import evalImg from "../assets/ai-ans.png";
import resumeImg from "../assets/resume.png";
import pdfImg from "../assets/pdf.png";
import analyticsImg from "../assets/history.png";
import hrImg from "../assets/HR.png";
import techImg from "../assets/tech.png";
import confidenceImg from "../assets/confi.png";
import creditImg from "../assets/credit.png";

const steps = [
  {
    icon: <BsRobot size={20} />,
    step: "STEP 1",
    title: "Role & Experience Selection",
    desc: "AI adjusts difficulty based on selected job role.",
  },
  {
    icon: <BsMic size={20} />,
    step: "STEP 2",
    title: "Smart Voice Interview",
    desc: "Dynamic follow-up questions based on your answers.",
  },
  {
    icon: <BsClock size={20} />,
    step: "STEP 3",
    title: "Timer Based Simulation",
    desc: "Real interview pressure with time tracking.",
  },
];

const capabilities = [
  {
    image: evalImg,
    icon: <BsBarChart size={16} />,
    title: "AI Answer Evaluation",
    desc: "Scores communication, technical accuracy and confidence.",
  },
  {
    image: resumeImg,
    icon: <BsFileEarmarkText size={16} />,
    title: "Resume Based Interview",
    desc: "Project-specific questions based on uploaded resume.",
  },
  {
    image: pdfImg,
    icon: <BsFileEarmarkText size={16} />,
    title: "Downloadable PDF Report",
    desc: "Detailed strengths, weaknesses and improvement insights.",
  },
  {
    image: analyticsImg,
    icon: <BsBarChart size={16} />,
    title: "History & Analytics",
    desc: "Track progress with performance graphs and topic analysis.",
  },
];

const interviewModes = [
  {
    image: hrImg,
    title: "HR Interview Mode",
    desc: "Behavioral and communication based evaluation.",
  },
  {
    image: techImg,
    title: "Technical Mode",
    desc: "Deep technical questioning based on selected role.",
  },
  {
    image: confidenceImg,
    title: "Confidence Detection",
    desc: "Basic tone and voice analysis insights.",
  },
  {
    image: creditImg,
    title: "Credits System",
    desc: "Unlock premium interview sessions easily.",
  },
];

function Home() {
  const { userData } = useSelector((state) => state.user);
  const [showAuth, setShowAuth] = useState(false);
  const navigate = useNavigate();

  const handleProtectedNavigation = (path) => {
    if (!userData) {
      setShowAuth(true);
      return;
    }
    navigate(path);
  };

  return (
    <div className="min-h-screen bg-[#f3f3f3] flex flex-col">
      <Navbar />

      <div className="flex-1 px-4 sm:px-6 py-14 sm:py-20">
        <div className="max-w-6xl mx-auto">
          {/* Top Badge */}
          <div className="flex justify-center mb-6">
            <motion.div
              initial={{ opacity: 0, y: -30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ duration: 0.5 }}
              className="bg-gray-100 text-gray-600 text-xs sm:text-sm px-4 py-1.5 rounded-full inline-flex items-center gap-2 border border-gray-200 shadow-xs"
            >
              <HiSparkles className="text-green-600" size={16} />
              <span>AI Powered Smart Interview Platform</span>
            </motion.div>
          </div>

          {/* Hero Heading & Description */}
          <div className="text-center max-w-3xl mx-auto">
            <motion.h1
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ duration: 0.6 }}
              className="text-3xl sm:text-4xl lg:text-6xl font-semibold leading-tight text-gray-900"
            >
              Practice Interviews with
              <br />
              <motion.span
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: false, amount: 0.3 }}
                transition={{ duration: 0.6, delay: 0.15 }}
                className="relative inline-block mt-2 bg-green-100 text-green-600 px-5 py-1 rounded-full"
              >
                AI Intelligence
              </motion.span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="text-gray-500 mt-6 max-w-2xl mx-auto text-sm sm:text-lg leading-relaxed"
            >
              Role-based mock interviews with smart follow-ups, adaptive
              difficulty and real-time performance evaluation.
            </motion.p>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ duration: 0.6, delay: 0.35 }}
              className="flex flex-wrap justify-center gap-4 mt-10"
            >
              <motion.button
                onClick={() => handleProtectedNavigation("/interview")}
                whileHover={{ opacity: 0.9, scale: 1.03 }}
                whileTap={{ opacity: 1, scale: 0.98 }}
                className="bg-black text-white px-8 sm:px-10 py-3 rounded-full text-sm sm:text-base font-medium hover:opacity-90 transition-opacity shadow-md cursor-pointer"
              >
                Start Interview
              </motion.button>

              <motion.button
                onClick={() => handleProtectedNavigation("/history")}
                whileHover={{ opacity: 0.9, scale: 1.03 }}
                whileTap={{ opacity: 1, scale: 0.98 }}
                className="border border-gray-300 bg-white px-8 sm:px-10 py-3 rounded-full text-sm sm:text-base font-medium hover:bg-gray-100 transition-colors cursor-pointer"
              >
                View History
              </motion.button>
            </motion.div>
          </div>

          {/* 3-Step Cards */}
          <div className="mt-20 md:mt-24 flex flex-col md:flex-row justify-center items-center gap-12 md:gap-8">
            {steps.map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 60 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ duration: 0.6 + index * 0.2 }}
                whileHover={{ rotate: 0, scale: 1.06 }}
                className={`relative bg-white rounded-3xl border-2 border-green-100 hover:border-green-500 p-10 w-80 max-w-[90%] shadow-md hover:shadow-2xl transition-colors duration-300 text-center ${index === 0 ? "md:rotate-[-4deg]" : ""
                  } ${index === 1 ? "md:rotate-[3deg] md:-mt-6 shadow-xl" : ""
                  } ${index === 2 ? "md:rotate-[-3deg]" : ""}`}
              >
                {/* Floating Top Icon */}
                <div className="w-12 h-12 bg-white border-2 border-green-500 rounded-xl flex items-center justify-center text-green-600 shadow-sm absolute -top-6 left-1/2 -translate-x-1/2">
                  {item.icon}
                </div>

                <p className="text-xs font-semibold text-green-600 tracking-wider uppercase mt-2 mb-2">
                  {item.step}
                </p>
                <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">
                  {item.title}
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Advanced AI Capabilities */}
          <div className="mt-24 sm:mt-32">
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ duration: 0.6 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-center text-gray-900 mb-12"
            >
              Advanced AI{" "}
              <span className="text-green-600">Capabilities</span>
            </motion.h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {capabilities.map((item, index) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 60 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={{ duration: 0.6 + index * 0.15 }}
                  whileHover={{ scale: 1.02 }}
                  className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm hover:shadow-lg transition-shadow duration-300 flex flex-col sm:flex-row items-center gap-6"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-36 sm:w-44 h-36 object-contain shrink-0"
                  />

                  <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
                    <div className="w-9 h-9 bg-green-50 text-green-600 rounded-lg flex items-center justify-center mb-3">
                      {item.icon}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1.5">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Multiple Interview Modes */}
          <div className="mt-24 sm:mt-32">
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ duration: 0.6 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-center text-gray-900 mb-12"
            >
              Multiple Interview{" "}
              <span className="text-green-600">Modes</span>
            </motion.h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {interviewModes.map((mode, index) => (
                <motion.div
                  key={mode.title}
                  initial={{ opacity: 0, y: 60 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={{ duration: 0.6 + index * 0.15 }}
                  whileHover={{ scale: 1.02 }}
                  className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm hover:shadow-lg transition-shadow duration-300 flex flex-col-reverse sm:flex-row items-center justify-between gap-6"
                >
                  <div className="flex-1 text-center sm:text-left">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1.5">
                      {mode.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
                      {mode.desc}
                    </p>
                  </div>

                  <img
                    src={mode.image}
                    alt={mode.title}
                    className="w-28 sm:w-32 h-28 object-contain shrink-0"
                  />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Footer />

      {showAuth && <AuthModel onClose={() => setShowAuth(false)} />}
    </div>
  );
}

export default Home;
