import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import Step3Report from "../components/Step3Report.jsx";

const serverUrl =
  import.meta.env.VITE_SERVER_URL || "http://localhost:5000";

function InterviewReport() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const result = await axios.get(
          `${serverUrl}/api/interview/report/${id}`,
          { withCredentials: true }
        );
        setReport(result.data);
      } catch (err) {
        console.error("Failed to fetch interview report:", err);
        setError(
          err.response?.data?.message || "Failed to load interview report."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-sm text-gray-500">
        Loading Interview Report...
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 gap-4 p-6">
        <p className="text-sm text-red-500">
          {error || "Report not found."}
        </p>
        <button
          type="button"
          onClick={() => navigate("/history")}
          className="px-5 py-2 rounded-full bg-black text-white text-sm font-medium cursor-pointer"
        >
          Back to History
        </button>
      </div>
    );
  }

  return <Step3Report report={report} />;
}

export default InterviewReport;
