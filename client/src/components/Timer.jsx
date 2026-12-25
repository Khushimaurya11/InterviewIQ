function Timer({ timeLeft, totalTime }) {
  const safeTotal = totalTime > 0 ? totalTime : 60;
  const percentage = Math.max(0, Math.min(100, (timeLeft / safeTotal) * 100));

  const size = 84;
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const isLow = timeLeft <= 10;

  return (
    <div className="relative flex items-center justify-center w-[84px] h-[84px] mx-auto my-4">
      <svg className="w-full h-full -rotate-90" viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={isLow ? "#ef4444" : "#10b981"}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-500 ease-linear"
        />
      </svg>

      <span
        className={`absolute text-base font-semibold ${
          isLow ? "text-red-500" : "text-gray-700"
        }`}
      >
        {timeLeft}s
      </span>
    </div>
  );
}

export default Timer;
