import React from "react";

function AnalyticsCard({ analytic }) {
  const percentageColor =
    analytic.percentage > 0
      ? analytic.percentage > 30
        ? "text-[#279F51]"
        : "text-[#FF8901]"
      : "text-[#FF392B]";

  return (
    <div className="font-[Inter] relative bg-white shadow-md shadow-[#3326AE14] p-6 rounded-[11px]">
      <h2 className="text-[#8E95A9] text-[13px] font-medium mb-1">
        {analytic.name}
      </h2>

      <div className="flex items-start justify-between">
        <h3 className="text-[#1C2A53] font-semibold text-[22px]">
          {analytic.amount}
        </h3>

        {/* Sparkline instead of image */}
        <SparkLine percentage={analytic.percentage} />
      </div>

      <p
        className={`${percentageColor} absolute top-5 right-4 text-[13px] font-bold`}
      >
        {analytic.percentage > 0 ? "+" : ""}
        {analytic.percentage}%
      </p>
    </div>
  );
}

export default AnalyticsCard;

const SparkLine = ({ percentage }) => {
  const color =
    percentage > 0
      ? percentage > 30
        ? "#279F51" // green
        : "#FF8901" // orange
      : "#FF392B"; // red

  return (
    <svg
      width="80"
      height="30"
      viewBox="0 0 80 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M2 20 C10 10, 18 10, 26 18 S42 26, 50 14 S62 6, 68 10"
        stroke={color}
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="68" cy="10" r="4" fill={color} />
    </svg>
  );
};
