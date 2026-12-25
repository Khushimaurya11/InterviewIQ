import React, { useState } from "react";
import { motion } from "motion/react";
import { BsRobot } from "react-icons/bs";
import { IoSparkles } from "react-icons/io5";
import { FcGoogle } from "react-icons/fc";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice.js";

import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "../utils/firebase";
import { serverUrl } from "../utils/serverUrl.js";

function Auth({ isModel = false, onClose }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGoogleAuth = async () => {
    try {
      setError("");
      setLoading(true);

      const response = await signInWithPopup(auth, provider);
      const googleUser = response.user;

      const result = await axios.post(
        `${serverUrl}/api/auth/google`,
        {
          name: googleUser.displayName,
          email: googleUser.email,
          profilePicture: googleUser.photoURL || "",
        },
        { withCredentials: true }
      );

      dispatch(setUserData(result.data.user));
      if (isModel && onClose) {
        onClose();
      } else {
        navigate("/");
      }
    } catch (err) {
      console.error("Google auth failed:", err);
      setError(
        err.response?.data?.message ||
          err.code ||
          err.message ||
          "Google sign-in failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const authCard = (
    <motion.div
      initial={{ opacity: 0, y: -40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.05 }}
      className="w-full max-w-md bg-white rounded-3xl shadow-md border border-gray-200 px-8 py-10 flex flex-col items-center"
    >
      {/* Logo and Branding */}
      <div className="flex items-center justify-center gap-3 mb-6">
        <div className="bg-black text-white p-2 rounded-lg flex items-center justify-center">
          <BsRobot size={18} />
        </div>
        <h2 className="font-semibold text-lg text-gray-900">
          InterviewIQ.AI
        </h2>
      </div>

      {/* Heading */}
      <h1 className="text-2xl font-semibold text-center text-gray-900 leading-snug mb-2">
        Continue with
      </h1>

      {/* AI Smart Interview Badge */}
      <div className="inline-flex items-center gap-2 bg-green-100 text-green-600 px-4 py-1.5 rounded-full text-lg font-medium mb-5">
        <IoSparkles size={16} />
        <span>AI Smart Interview</span>
      </div>

      {/* Description */}
      <p className="text-gray-500 text-center text-sm leading-relaxed mb-8">
        Sign in to start AI-powered mock interviews, track your progress, and
        unlock detailed performance insights.
      </p>

      <motion.button
        onClick={handleGoogleAuth}
        disabled={loading}
        whileHover={{ opacity: 0.9, scale: 1.03 }}
        whileTap={{ opacity: 1, scale: 0.98 }}
        className="w-full flex items-center justify-center gap-3 py-3 bg-black text-white rounded-full shadow-md cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
      >
        <FcGoogle size={20} />
        {loading ? "Signing in..." : "Continue with Google"}
      </motion.button>

      {error && (
        <p className="mt-4 text-sm text-red-500 text-center">{error}</p>
      )}
    </motion.div>
  );

  if (isModel) {
    return authCard;
  }

  return (
    <div className="w-full min-h-screen bg-[#f3f3f3] flex items-center justify-center px-6 py-12">
      {authCard}
    </div>
  );
}

export default Auth;
