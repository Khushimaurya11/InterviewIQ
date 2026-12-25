const isLocalhost =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1");

export const serverUrl =
  import.meta.env.VITE_SERVER_URL ||
  (isLocalhost
    ? "http://localhost:5000"
    : "https://interviewiq-wjd3.onrender.com");
