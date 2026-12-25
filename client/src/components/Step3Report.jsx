import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { FaArrowLeft } from "react-icons/fa";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

function PerformanceTrendChart({ questions }) {
  const data =
    questions.length > 0
      ? questions.map((q, i) => ({
          label: `Q${i + 1}`,
          score: Number(q.score ?? 0),
        }))
      : [
          { label: "Q1", score: 0 },
          { label: "Q2", score: 0 },
          { label: "Q3", score: 0 },
          { label: "Q4", score: 0 },
          { label: "Q5", score: 0 },
        ];

  const width = 620;
  const height = 220;
  const padLeft = 36;
  const padRight = 24;
  const padTop = 18;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const yTicks = [0, 3, 6, 10];
  const getY = (val) => padTop + plotH - (Math.min(10, Math.max(0, val)) / 10) * plotH;
  const getX = (idx) =>
    data.length === 1
      ? padLeft + plotW / 2
      : padLeft + (idx / (data.length - 1)) * plotW;

  const points = data.map((d, i) => ({
    x: getX(i),
    y: getY(d.score),
    ...d,
  }));

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");

  const areaPath = `${linePath} L ${points[points.length - 1].x} ${getY(
    0
  )} L ${points[0].x} ${getY(0)} Z`;

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-52 sm:h-56 overflow-visible"
      >
        <defs>
          <linearGradient id="scoreAreaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal dashed grid lines & Y-axis labels */}
        {yTicks.map((tick) => {
          const y = getY(tick);
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#e5e7eb"
                strokeDasharray="3 3"
              />
              <text
                x={padLeft - 10}
                y={y + 4}
                textAnchor="end"
                className="fill-gray-400 text-[11px]"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Vertical dashed grid lines & X-axis labels */}
        {points.map((p) => (
          <g key={p.label}>
            <line
              x1={p.x}
              y1={padTop}
              x2={p.x}
              y2={getY(0)}
              stroke="#f3f4f6"
              strokeDasharray="3 3"
            />
            <text
              x={p.x}
              y={height - 6}
              textAnchor="middle"
              className="fill-gray-500 text-[11px]"
            >
              {p.label}
            </text>
          </g>
        ))}

        {/* Left Y-axis & bottom X-axis border lines */}
        <line
          x1={padLeft}
          y1={padTop}
          x2={padLeft}
          y2={getY(0)}
          stroke="#9ca3af"
          strokeWidth={1}
        />
        <line
          x1={padLeft}
          y1={getY(0)}
          x2={width - padRight}
          y2={getY(0)}
          stroke="#10b981"
          strokeWidth={1.5}
        />

        {/* Area Fill */}
        <motion.path
          d={areaPath}
          fill="url(#scoreAreaGradient)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        />

        {/* Trend Line */}
        <motion.path
          d={linePath}
          fill="none"
          stroke="#10b981"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />

        {/* Data Points */}
        {points.map((p, i) => (
          <g key={p.label}>
            <motion.circle
              cx={p.x}
              cy={p.y}
              r={4.5}
              fill="#ffffff"
              stroke="#10b981"
              strokeWidth={2.5}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2 + i * 0.08 }}
            />
            <title>{`${p.label}: ${p.score}/10`}</title>
          </g>
        ))}
      </svg>
    </div>
  );
}

function Step3Report({ report }) {
  const navigate = useNavigate();

  const {
    finalScore = 0,
    confidence = 0,
    communication = 0,
    correctness = 0,
    questionWiseScore = [],
  } = report || {};

  const percentage = Math.max(0, Math.min(100, (finalScore / 10) * 100));
  const size = 112;
  const strokeWidth = 9;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const getPerformanceText = (score) => {
    if (score >= 8) {
      return {
        title: "Excellent performance!",
        desc: "Strong clarity, confidence, and accuracy.",
      };
    }
    if (score >= 5) {
      return {
        title: "Good foundation!",
        desc: "Keep practicing to sharpen technical depth.",
      };
    }
    return {
      title: "Significant improvement required.",
      desc: "Work on clarity and confidence.",
    };
  };

  const performance = getPerformanceText(finalScore);

  const metrics = [
    { label: "Confidence", value: confidence },
    { label: "Communication", value: communication },
    { label: "Correctness", value: correctness },
  ];

  const getProfessionalAdvice = (score) => {
    if (score >= 8) {
      return "Excellent performance overall. Keep refining advanced technical depth, edge-case reasoning, and concise executive summaries.";
    }
    if (score >= 5) {
      return "Good foundation. Work on adding concrete examples, structured explanations, and deeper technical clarity in your answers.";
    }
    return "Significant improvement required. Focus on structured thinking, clarity, and confident delivery. Practice answering aloud regularly.";
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 18;
    const contentWidth = pageWidth - margin * 2;

    // Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(16, 185, 129);
    doc.text("AI Interview Performance Report", pageWidth / 2, 22, {
      align: "center",
    });

    // Green divider line
    doc.setDrawColor(16, 185, 129);
    doc.setLineWidth(0.5);
    doc.line(margin, 28, pageWidth - margin, 28);

    // Final Score Box
    doc.setFillColor(236, 253, 245);
    doc.roundedRect(margin, 36, contentWidth, 20, 4, 4, "F");
    doc.setFontSize(13);
    doc.setTextColor(17, 24, 39);
    doc.text(`Final Score: ${finalScore}/10`, pageWidth / 2, 48.5, {
      align: "center",
    });

    // Skill Scores Box
    doc.setFillColor(249, 250, 251);
    doc.roundedRect(margin, 64, contentWidth, 30, 4, 4, "F");
    doc.setFontSize(11);
    doc.setTextColor(17, 24, 39);
    doc.text(`Confidence: ${confidence}`, margin + 8, 74);
    doc.text(`Communication: ${communication}`, margin + 8, 82);
    doc.text(`Correctness: ${correctness}`, margin + 8, 90);

    // Professional Advice Box
    const adviceText = getProfessionalAdvice(finalScore);
    const wrappedAdvice = doc.splitTextToSize(adviceText, contentWidth - 16);
    const adviceBoxHeight = 18 + wrappedAdvice.length * 6;

    doc.setDrawColor(209, 213, 219);
    doc.setLineWidth(0.4);
    doc.roundedRect(margin, 102, contentWidth, adviceBoxHeight, 4, 4, "S");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(17, 24, 39);
    doc.text("Professional Advice", margin + 8, 112);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(75, 85, 99);
    doc.text(wrappedAdvice, margin + 8, 120);

    // Question-wise Table
    const tableRows = questionWiseScore.map((q, index) => [
      index + 1,
      q.question || "",
      `${q.score ?? 0}/10`,
      q.feedback || "No feedback available.",
    ]);

    autoTable(doc, {
      startY: 102 + adviceBoxHeight + 10,
      head: [["#", "Question", "Score", "Feedback"]],
      body: tableRows,
      theme: "grid",
      styles: {
        fontSize: 9,
        cellPadding: 4,
        textColor: [55, 65, 81],
        lineColor: [229, 231, 235],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [16, 185, 129],
        textColor: 255,
        fontStyle: "bold",
      },
      columnStyles: {
        0: { cellWidth: 10, halign: "center" },
        1: { cellWidth: 68 },
        2: { cellWidth: 20, halign: "center" },
        3: { cellWidth: "auto" },
      },
      alternateRowStyles: {
        fillColor: [249, 250, 251],
      },
    });

    doc.save("AI_Interview_Report.pdf");
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gradient-to-br from-emerald-50/60 via-white to-teal-50/60 px-4 sm:px-8 py-8"
    >
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Bar */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-center gap-4">
            <motion.button
              type="button"
              onClick={() => navigate("/history")}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              aria-label="Go to interview history"
              className="print:hidden w-10 h-10 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-700 hover:bg-gray-50 shadow-xs cursor-pointer"
            >
              <FaArrowLeft size={14} />
            </motion.button>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                Interview Analytics Dashboard
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                AI-powered performance insights
              </p>
            </div>
          </div>

          <motion.button
            type="button"
            onClick={downloadPDF}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="print:hidden bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium shadow-sm cursor-pointer"
          >
            Download PDF
          </motion.button>
        </motion.div>

        {/* Main 12-Column Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Overall Performance + Skill Evaluation */}
          <div className="lg:col-span-4 space-y-6">
            {/* Overall Performance */}
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs text-center"
            >
              <p className="text-xs font-medium text-gray-500 mb-4">
                Overall Performance
              </p>

              <div className="relative flex items-center justify-center w-[112px] h-[112px] mx-auto mb-3">
                <svg
                  className="w-full h-full -rotate-90"
                  viewBox={`0 0 ${size} ${size}`}
                >
                  <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="transparent"
                    stroke="#e5e7eb"
                    strokeWidth={strokeWidth}
                  />
                  <motion.circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="transparent"
                    stroke="#10b981"
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset }}
                    transition={{ duration: 1, ease: "easeOut" }}
                  />
                </svg>
                <span className="absolute text-xl font-bold text-gray-700">
                  {finalScore}/10
                </span>
              </div>

              <p className="text-xs text-gray-400 mb-3">Out of 10</p>

              <h3 className="text-sm font-semibold text-gray-900">
                {performance.title}
              </h3>
              <p className="text-xs text-gray-500 mt-1">{performance.desc}</p>
            </motion.div>

            {/* Skill Evaluation */}
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs"
            >
              <h2 className="text-sm font-semibold text-gray-900 mb-5">
                Skill Evaluation
              </h2>

              <div className="space-y-4">
                {metrics.map((metric, index) => {
                  const widthPercent = Math.max(
                    0,
                    Math.min(100, (metric.value / 10) * 100)
                  );
                  return (
                    <div key={metric.label}>
                      <div className="flex justify-between text-xs font-medium mb-1.5">
                        <span className="text-gray-700">{metric.label}</span>
                        <span className="text-emerald-600 font-semibold">
                          {metric.value}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: "0%" }}
                          animate={{ width: `${widthPercent}%` }}
                          transition={{
                            duration: 0.8,
                            delay: 0.25 + index * 0.1,
                            ease: "easeOut",
                          }}
                          className="h-full bg-emerald-500 rounded-full"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>

          {/* Right Column: Performance Trend + Question Breakdown */}
          <div className="lg:col-span-8 space-y-6">
            {/* Performance Trend Chart */}
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs"
            >
              <h2 className="text-sm font-semibold text-gray-900 mb-4">
                Performance Trend
              </h2>
              <PerformanceTrendChart questions={questionWiseScore} />
            </motion.div>

            {/* Question Breakdown */}
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs"
            >
              <h2 className="text-sm font-semibold text-gray-900 mb-4">
                Question Breakdown
              </h2>

              <div className="space-y-4">
                {questionWiseScore.map((q, index) => (
                  <motion.div
                    key={q._id || index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.15 }}
                    transition={{ duration: 0.4, delay: index * 0.05 }}
                    className="border border-gray-200 rounded-2xl p-4 sm:p-5 bg-gray-50/50 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-gray-400">
                        Question {index + 1}
                      </span>
                      <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                        {q.score ?? 0}/10
                      </span>
                    </div>

                    <p className="text-sm font-semibold text-gray-900 leading-relaxed">
                      {q.question}
                    </p>

                    {q.answer && (
                      <div className="bg-white border border-gray-200 rounded-xl p-3 text-xs text-gray-600">
                        <span className="font-semibold text-gray-800 mr-1.5">
                          Your Answer:
                        </span>
                        {q.answer}
                      </div>
                    )}

                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs">
                      <p className="font-semibold text-emerald-700 mb-0.5">
                        AI Feedback
                      </p>
                      <p className="text-gray-700">
                        {q.feedback || "No feedback available for this question."}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default Step3Report;
