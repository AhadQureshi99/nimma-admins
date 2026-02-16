import React, { useState, useEffect } from "react";
import StatsOverview from "../components/Dashboard/StatsOverview";
import DashboardChart from "../components/Dashboard/DashboardChart";
import RevenueByDevice from "../components/Dashboard/RevenueByDevice";
import LatestOrders from "../components/Dashboard/LatestOrders";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { IoIosArrowDown } from "react-icons/io";
import { dashboardService } from "../services";

function Dashboard() {
  const [dateRange, setDateRange] = useState([null, null]);
  const [startDate, endDate] = dateRange;
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [dateRange]);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const data = await dashboardService.getDashboardStats();
      if (data) setStats(data);
    } catch (err) {
      console.error("Error loading dashboard:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="text-black">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-[Inter] text-xl font-medium text-[#0A1857]">
          Dashboard
        </h1>
        <div className="cursor-pointer inline-flex items-center justify-center gap-1 px-3 py-2 font-[Inter] text-[#1C2A53] text-sm bg-white rounded-sm">
          <DatePicker
            selectsRange
            startDate={startDate}
            endDate={endDate}
            onChange={(update) => setDateRange(update)}
            dateFormat="MMM dd"
            placeholderText="Jan 01 - Jan 28"
            className="w-[120px] text-[#1C2A53] text-sm font-medium focus:outline-none cursor-pointer"
            calendarClassName="react-datepicker"
            popperPlacement="bottom-start"
            popperClassName="z-[9999]"
            showPopperArrow={false}
          />
          <IoIosArrowDown className="text-[#C8CAD8] text-base" />
        </div>
      </div>
      {isLoading ? (
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0A1857]"></div>
        </div>
      ) : (
        <>
          <StatsOverview stats={stats} />
          <div className="flex gap-4 items-stretch mt-4 ">
            <DashboardChart stats={stats} />
            <RevenueByDevice stats={stats} />
          </div>
          <LatestOrders />
        </>
      )}
    </div>
  );
}

export default Dashboard;
