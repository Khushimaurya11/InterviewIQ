import { useEffect } from "react";
import { useSelector } from "react-redux";
import { FaTimes } from "react-icons/fa";
import Auth from "../pages/Auth.jsx";

function AuthModel({ onClose }) {
  const { userData } = useSelector((state) => state.user);

  useEffect(() => {
    if (userData) {
      onClose();
    }
  }, [userData, onClose]);

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/10 backdrop-blur-sm px-4">
      <div className="relative w-full max-w-md">
        <button
          onClick={onClose}
          aria-label="Close login modal"
          className="absolute top-6 right-6 z-10 text-gray-800 hover:text-black cursor-pointer"
        >
          <FaTimes size={18} />
        </button>

        <Auth isModel={true} onClose={onClose} />
      </div>
    </div>
  );
}

export default AuthModel;
