import React from "react";

const StatsCard = ({ stat }) => {
  const isPositive = stat.percentage >= 0;
  const percentageColor = isPositive ? "text-[#279F51]" : "text-[#FF392B]";

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm shadow-[#3326AE14] font-[Inter]">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: stat.iconBg }}
          >
            {stat.icon}
          </div>
          <span className="text-[#8E95A9] text-xs font-medium">
            {stat.title}
          </span>
        </div>
        <span className={`${percentageColor} text-xs font-semibold`}>
          {isPositive ? "+" : ""}
          {stat.percentage}%
        </span>
      </div>

      <div className="flex items-end justify-between">
        <h3 className="text-[#1C2A53] font-semibold text-xl">{stat.value}</h3>
        <SparkLine color={stat.chartColor} data={stat.chartData} />
      </div>
    </div>
  );
};

const SparkLine = ({ color, data = [4, 8, 5, 12, 8, 15, 10] }) => {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;

  const points = data
    .map((val, i) => {
      const x = (i / (data.length - 1)) * 60;
      const y = 20 - ((val - min) / range) * 16;
      return `${x},${y}`;
    })
    .join(" ");

  const pathD = `M ${points.split(" ").join(" L ")}`;

  return (
    <svg width="70" height="24" viewBox="0 0 70 24" fill="none">
      <path
        d={pathD}
        stroke={color}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default StatsCard;
