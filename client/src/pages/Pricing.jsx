import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "motion/react";
import { FaArrowLeft, FaCheckCircle } from "react-icons/fa";
import { BsCoin } from "react-icons/bs";
import { setUserData } from "../redux/userSlice.js";
import AuthModel from "../components/AuthModel.jsx";

const serverUrl =
  import.meta.env.VITE_SERVER_URL || "http://localhost:5000";

const plans = [
  {
    id: "free",
    name: "Free",
    price: 0,
    credits: 100,
    description: "Great for trying out AI mock interviews.",
    features: [
      "100 Free Welcome Credits",
      "2 AI Mock Interviews",
      "Basic Performance Feedback",
      "Voice & Text Answers",
    ],
    badge: "",
    highlighted: false,
  },
  {
    id: "basic",
    name: "Starter Pack",
    price: 199,
    credits: 200,
    description: "Ideal for focused interview preparation.",
    features: [
      "200 Interview Credits",
      "4 Full AI Mock Interviews",
      "Resume-Based Questions",
      "Downloadable PDF Reports",
    ],
    badge: "Most Popular",
    highlighted: true,
  },
  {
    id: "pro",
    name: "Pro Pack",
    price: 499,
    credits: 600,
    description: "Best value for intensive job preparation.",
    features: [
      "600 Interview Credits",
      "12 Full AI Mock Interviews",
      "Technical + HR Interview Modes",
      "Detailed Analytics & History",
    ],
    badge: "Best Value",
    highlighted: false,
  },
];

function Pricing() {
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [loadingPlan, setLoadingPlan] = useState("");
  const [selectedPlan, setSelectedPlan] = useState("basic");
  const [showAuth, setShowAuth] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handlePayment = async (plan) => {
    setError("");
    setMessage("");

    if (plan.id === "free") {
      navigate("/interview");
      return;
    }

    if (!userData) {
      setShowAuth(true);
      return;
    }

    if (!window.Razorpay) {
      setError("Razorpay checkout failed to load. Refresh and try again.");
      return;
    }

    try {
      setLoadingPlan(plan.id);

      const { data } = await axios.post(
        `${serverUrl}/api/payment/order`,
        { planId: plan.id },
        { withCredentials: true }
      );

      const options = {
        key: data.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: data.order.amount,
        currency: data.order.currency,
        name: "InterviewIQ.AI",
        description: `${plan.name} - ${plan.credits} Credits`,
        order_id: data.order.id,
        prefill: {
          name: userData.name,
          email: userData.email,
        },
        theme: {
          color: "#10b981",
        },
        handler: async (response) => {
          try {
            const verifyRes = await axios.post(
              `${serverUrl}/api/payment/verify`,
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
              { withCredentials: true }
            );

            if (verifyRes.data?.user) {
              dispatch(setUserData(verifyRes.data.user));
            }
            setMessage(
              `Payment successful! ${plan.credits} credits have been added to your account.`
            );
          } catch (verifyErr) {
            console.error("Verify payment error:", verifyErr);
            setError(
              verifyErr.response?.data?.message ||
                "Payment verification failed."
            );
          } finally {
            setLoadingPlan("");
          }
        },
        modal: {
          ondismiss: () => {
            setLoadingPlan("");
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on("payment.failed", (resp) => {
        setError(resp.error?.description || "Payment failed. Please try again.");
        setLoadingPlan("");
      });
      razorpay.open();
    } catch (err) {
      console.error("Order creation error:", err);
      setError(
        err.response?.data?.message ||
          "Could not start payment. Check Razorpay configuration."
      );
      setLoadingPlan("");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gradient-to-br from-emerald-50/60 via-white to-teal-50/60 px-4 sm:px-6 py-10"
    >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-wrap items-center justify-between gap-4 mb-10"
        >
          <div className="flex items-center gap-4">
            <motion.button
              type="button"
              onClick={() => navigate("/")}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              aria-label="Back to home"
              className="w-10 h-10 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-700 hover:bg-gray-50 shadow-xs cursor-pointer"
            >
              <FaArrowLeft size={14} />
            </motion.button>

            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                Pricing <span className="text-emerald-600">Plans</span>
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                Top up credits anytime to unlock more AI mock interviews
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-full text-sm font-medium shadow-xs">
            <BsCoin size={18} className="text-emerald-600" />
            <span className="text-gray-700">
              Available Credits:{" "}
              <strong className="text-emerald-600">
                {userData?.credits ?? 100}
              </strong>
            </span>
          </div>
        </motion.div>

        {message && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl px-5 py-3.5 text-sm text-center font-medium"
          >
            {message}
          </motion.div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 bg-red-50 border border-red-200 text-red-600 rounded-2xl px-5 py-3.5 text-sm text-center"
          >
            {error}
          </motion.div>
        )}

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {plans.map((plan, index) => {
            const isSelected = selectedPlan === plan.id;
            const isLoading = loadingPlan === plan.id;

            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: index * 0.1 }}
                whileHover={{ scale: 1.02, y: -4 }}
                onClick={() => setSelectedPlan(plan.id)}
                className={`relative bg-white rounded-3xl p-8 flex flex-col justify-between cursor-pointer transition-shadow duration-300 ${
                  plan.highlighted || isSelected
                    ? "border-2 border-emerald-500 shadow-lg"
                    : "border border-gray-200 shadow-xs hover:shadow-md"
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-xs font-semibold px-4 py-1 rounded-full shadow-xs">
                    {plan.badge}
                  </span>
                )}

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-lg font-semibold text-gray-900">
                      {plan.name}
                    </h2>
                    <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
                      {plan.credits} Credits
                    </span>
                  </div>

                  <p className="text-xs text-gray-500 mb-6">
                    {plan.description}
                  </p>

                  <div className="mb-6">
                    <span className="text-3xl sm:text-4xl font-bold text-gray-900">
                      ₹{plan.price}
                    </span>
                    <span className="text-xs text-gray-400 ml-1.5">
                      {plan.price === 0 ? "/ forever" : "/ one-time"}
                    </span>
                  </div>

                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-center gap-2.5 text-xs sm:text-sm text-gray-600"
                      >
                        <FaCheckCircle
                          size={14}
                          className="text-emerald-500 shrink-0"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <motion.button
                  type="button"
                  disabled={Boolean(loadingPlan)}
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePayment(plan);
                  }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`w-full py-3 rounded-full text-sm font-medium transition-colors cursor-pointer disabled:opacity-60 ${
                    plan.highlighted
                      ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                      : "bg-black hover:opacity-90 text-white"
                  }`}
                >
                  {isLoading
                    ? "Processing..."
                    : plan.price === 0
                    ? "Start Free Interview"
                    : `Buy ${plan.credits} Credits`}
                </motion.button>
              </motion.div>
            );
          })}
        </div>
      </div>

      {showAuth && <AuthModel onClose={() => setShowAuth(false)} />}
    </motion.div>
  );
}

export default Pricing;
