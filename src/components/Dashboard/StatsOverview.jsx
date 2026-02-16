import React from "react";
import StatsCard from "./StatsCard";
import { FiDollarSign } from "react-icons/fi";
import { LuShoppingBag, LuUsers } from "react-icons/lu";
import { HiOutlineUserGroup } from "react-icons/hi2";
import { TbChartLine } from "react-icons/tb";

const defaultStatsData = [
  {
    id: 1,
    title: "Revenue",
    value: "$0",
    percentage: 0,
    iconBg: "#EEF4FF",
    chartColor: "#FF8901",
    chartData: [0, 0, 0, 0, 0, 0, 0],
    icon: <FiDollarSign className="text-[#3B82F6] w-4 h-4" />,
  },
  {
    id: 2,
    title: "Orders",
    value: "0",
    percentage: 0,
    iconBg: "#FEF3E8",
    chartColor: "#FF8901",
    chartData: [0, 0, 0, 0, 0, 0, 0],
    icon: <LuShoppingBag className="text-[#FF8901] w-4 h-4" />,
  },
  {
    id: 3,
    title: "Users",
    value: "0",
    percentage: 0,
    iconBg: "#EEF4FF",
    chartColor: "#3B82F6",
    chartData: [0, 0, 0, 0, 0, 0, 0],
    icon: <LuUsers className="text-[#3B82F6] w-4 h-4" />,
  },
  {
    id: 4,
    title: "Active Subscribers",
    value: "0",
    percentage: 0,
    iconBg: "#E8F8EE",
    chartColor: "#22C55E",
    chartData: [0, 0, 0, 0, 0, 0, 0],
    icon: <HiOutlineUserGroup className="text-[#22C55E] w-4 h-4" />,
  },
  {
    id: 5,
    title: "Monthly Recurring Revenue (MRR)",
    value: "$0",
    percentage: 0,
    iconBg: "#F3E8FF",
    chartColor: "#A855F7",
    chartData: [0, 0, 0, 0, 0, 0, 0],
    icon: <TbChartLine className="text-[#A855F7] w-4 h-4" />,
  },
];

const StatsOverview = ({ stats }) => {
  const statsData = stats
    ? [
        {
          ...defaultStatsData[0],
          value: `$${stats.revenue?.toLocaleString() || 0}`,
          percentage: stats.revenueChange || 0,
          chartData: stats.revenueChart || defaultStatsData[0].chartData,
        },
        {
          ...defaultStatsData[1],
          value: stats.totalOrders?.toLocaleString() || "0",
          percentage: stats.ordersChange || 0,
          chartData: stats.ordersChart || defaultStatsData[1].chartData,
        },
        {
          ...defaultStatsData[2],
          value:
            stats.totalUsers >= 1000
              ? `${(stats.totalUsers / 1000).toFixed(1)}K`
              : stats.totalUsers?.toString() || "0",
          percentage: stats.usersChange || 0,
          chartData: stats.usersChart || defaultStatsData[2].chartData,
        },
        {
          ...defaultStatsData[3],
          value: stats.activeSubscribers?.toString() || "0",
          percentage: stats.subscribersChange || 0,
          chartData: stats.subscribersChart || defaultStatsData[3].chartData,
        },
        {
          ...defaultStatsData[4],
          value: `$${stats.mrr?.toLocaleString() || 0}`,
          percentage: stats.mrrChange || 0,
          chartData: stats.mrrChart || defaultStatsData[4].chartData,
        },
      ]
    : defaultStatsData;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
      {statsData.map((stat) => (
        <StatsCard key={stat.id} stat={stat} />
      ))}
    </div>
  );
};

export default StatsOverview;
