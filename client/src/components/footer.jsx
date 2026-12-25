import { motion } from "motion/react";
import { BsRobot } from "react-icons/bs";

function Footer() {
  return (
    <footer className="bg-[#f3f3f3] flex justify-center px-4 pb-6 pt-2">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.2 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-5xl bg-white rounded-[20px] shadow-sm border border-gray-200 px-6 py-4 text-center"
      >
        <div className="flex items-center justify-center gap-2.5 mb-1.5">
          <div className="bg-black text-white p-1.5 rounded-lg">
            <BsRobot size={15} />
          </div>
          <h2 className="font-semibold text-base text-gray-900">
            InterviewIQ.AI
          </h2>
        </div>

        <p className="text-xs text-gray-500 max-w-lg mx-auto leading-relaxed">
          AI-powered interview preparation platform designed to improve
          communication skills, technical depth and professional confidence.
        </p>
      </motion.div>
    </footer>
  );
}

export default Footer;
