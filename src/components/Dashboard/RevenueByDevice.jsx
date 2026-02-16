import React from "react";
import { FaArrowRight } from "react-icons/fa";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

const defaultData = [
  {
    name: "NIIMA Fit",
    value: 1,
    displayValue: "$0.00",
    percent: "0%",
    color: "#FF8901",
  },
  {
    name: "NIIMA Care",
    value: 1,
    displayValue: "$0.00",
    percent: "0%",
    color: "#2F80ED",
  },
  {
    name: "Subscriptions",
    value: 1,
    displayValue: "$0.00",
    percent: "0%",
    color: "#5AC8FA",
  },
];

const RADIAN = Math.PI / 180;
const renderCustomizedLabel = ({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  index,
  payload,
}) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  // Show 0% if value is 1 (dummy data), otherwise show calculated percentage
  const displayValue = payload.value === 1 ? "0%" : `${payload.value}%`;

  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={12}
      fontWeight={600}
    >
      {displayValue}
    </text>
  );
};

const RevenueByDevice = ({ stats }) => {
  const data = stats?.salesByCategory && stats.salesByCategory.length > 0 
    ? stats.salesByCategory 
    : defaultData;

  return (
    <div className="w-full max-w-full lg:max-w-[34%] bg-white rounded-[11px] shadow-md shadow-[#3326AE05] p-4 md:p-6">
      {/* Header */}
      <div className="flex items-center justify-between ">
        <h2 className="text-base font-medium  text-[#0A1857]">
          Sales by Category
        </h2>
        <button className="flex items-center gap-2 text-[11px] text-[#555F7E] font-semibold hover:underline">
          More
          <FaArrowRight className="text-[#8E95A9] text-base" />
        </button>
      </div>

      {/* Chart */}
      <div className="w-full font-[Inter] h-[200px] md:h-[260px] relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              innerRadius="35%"
              outerRadius="70%"
              paddingAngle={2}
              startAngle={90}
              endAngle={-270}
              label={renderCustomizedLabel}
              labelLine={false}
            >
              {data.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Stats */}
      <div className="font-[Inter] flex items-start justify-between text-sm">
        <div className="flex flex-col gap-3">
          {data.slice(0, Math.ceil(data.length / 2)).map((item, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-[#8E95A9] text-[11px]">{item.name}</span>
              </div>
              <span className="font-semibold text-[11px] text-[#0A1857]">
                {item.displayValue}
              </span>
              <span className="text-[#8E95A9] text-[11px]">{item.percent}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          {data.slice(Math.ceil(data.length / 2)).map((item, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-[#8E95A9] text-[11px]">{item.name}</span>
              </div>
              <span className="font-semibold text-[11px] text-[#0A1857]">
                {item.displayValue}
              </span>
              <span className="text-[#8E95A9] text-[11px]">{item.percent}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RevenueByDevice;
