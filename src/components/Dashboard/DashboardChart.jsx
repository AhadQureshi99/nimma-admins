import { FaArrowRight } from "react-icons/fa";
import {
  ResponsiveContainer,
  ComposedChart,
  XAxis,
  YAxis,
  Bar,
  Cell,
  Tooltip,
} from "recharts";

const defaultData = [
  { day: "20", min: 0, max: 0 },
  { day: "22", min: 0, max: 0 },
  { day: "24", min: 0, max: 0 },
  { day: "26", min: 0, max: 0 },
  { day: "28", min: 0, max: 0 },
  { day: "30", min: 0, max: 0 },
  { day: "02", min: 0, max: 0 },
  { day: "04", min: 0, max: 0 },
  { day: "06", min: 0, max: 0 },
  { day: "08", min: 0, max: 0 },
  { day: "10", min: 0, max: 0 },
  { day: "12", min: 0, max: 0 },
  { day: "14", min: 0, max: 0 },
  { day: "16", min: 0, max: 0 },
];

export default function DashboardChart({ stats }) {
  // Use stats.revenueData if available, otherwise use default data
  const data = stats?.revenueData || defaultData;

  // Converts min/max into bar height
  const formattedData = data.map((d) => ({
    ...d,
    value: d.max - d.min,
    base: d.min,
  }));

  // Calculate max value for Y-axis domain (auto-scale)
  const maxValue = Math.max(...formattedData.map(d => d.value), 100);
  const yAxisMax = Math.ceil(maxValue / 100) * 100 + 100; // Round up to nearest 100 + buffer

  // Custom tooltip to show revenue
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3">
          <p className="text-sm text-gray-600">Day {label}</p>
          <p className="text-base font-semibold text-[#0A1857]">
            ${payload[0].value.toFixed(2)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-[63%] font-[Inter] bg-white rounded-2xl shadow-md p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-medium  text-[#0A1857]">
          Revenue Overview
        </h2>
        <button className="flex items-center gap-2 text-lg text-[#555F7E] font-semibold hover:underline">
          Advanced Report <FaArrowRight className="text-[#8E95A9]" />
        </button>
      </div>

      {/* Chart */}
      <div className="relative h-[260px] focus:outline-none">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={formattedData}
            margin={{ top: 20, right: 20, left: 20, bottom: 10 }}
          >
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#8E95A9", fontSize: 11 }}
            />
            <YAxis
              domain={[0, yAxisMax]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#8E95A9", fontSize: 11 }}
              tickFormatter={(value) => `$${value}`}
            />
            <Tooltip content={<CustomTooltip />} />

            {/* Range Bars */}
            <Bar dataKey="value" barSize={12} radius={[6, 6, 6, 6]}>
              {formattedData.map((entry, index) => (
                <Cell key={index} fill={entry.active ? "#FF392B" : "#FF8901"} />
              ))}
            </Bar>
          </ComposedChart>
        </ResponsiveContainer>

        {/* Active day highlight */}
        {formattedData.map(
          (d, i) =>
            d.active && (
              <div
                key={i}
                className="absolute top-0 bottom-0 w-10 rounded-full"
                style={{
                  left: `calc(${(i / formattedData.length) * 100}% + 18px)`,
                  transform: "translateX(-50%)",
                }}
              />
            ),
        )}
      </div>
    </div>
  );
}
