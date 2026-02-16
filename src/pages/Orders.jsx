import React, { useState, useMemo, useRef, useEffect } from "react";
import { IoIosArrowDown } from "react-icons/io";
import OrderDetail from "../components/Order/OrderDetail";
import { orderService } from "../services";
import {
  cancelled,
  currency,
  cust1,
  customer,
  date,
  delievered,
  inprocess,
  productIcon,
  status,
} from "../assets";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All Orders");
  const [timeFilter, setTimeFilter] = useState("All Time");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const dropdownRef = useRef(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const itemsPerPage = 10;
  const tabs = [
    "All Orders",
    "Pending Orders",
    "Shipped Orders",
    "Delivered Orders",
    "Cancelled Orders",
  ];

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setIsLoading(true);
    try {
      const data = await orderService.getOrders();
      if (data) {
        setOrders(
          data.map((order, idx) => ({
            id: order.id,
            sl: String(idx + 1).padStart(2, "0"),
            orderId: order.order_id || `#${order.id.slice(0, 6)}`,
            customer: order.customer?.name || "Unknown",
            customerId: order.customer?.customer_id || `CART${order.id.slice(0, 4).toUpperCase()}`,
            date: new Date(order.order_date || order.created_at).toLocaleDateString("en-GB"),
            product: order.product_name || order.product?.name || "Product",
            price: order.price || 0,
            status: order.status === "Delivered" ? "Delivered"
              : order.status === "Cancelled" || order.status === "Canceled" ? "Canceled"
              : order.status === "Shipped" ? "Shipped"
              : "In Process",
            profile: order.customer?.profile_image || cust1,
            rawData: order,
          })),
        );
      }
    } catch (err) {
      console.error("Error loading orders:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const parseDate = (dateStr) => {
    // Handle DD/MM/YYYY format from toLocaleDateString("en-GB")
    const [day, month, year] = dateStr.split("/").map(Number);
    return new Date(year, month - 1, day);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredData = useMemo(() => {
    const now = new Date();
    return orders.filter((item) => {
      const itemDate = parseDate(item.date);
      let passesTime = true;
      if (timeFilter === "This Week") {
        const startOfWeek = new Date(now);
        const diff = startOfWeek.getDate() - startOfWeek.getDay();
        startOfWeek.setDate(diff);
        startOfWeek.setHours(0, 0, 0, 0);
        passesTime = itemDate >= startOfWeek;
      } else if (timeFilter === "This Month") {
        passesTime =
          itemDate.getMonth() === now.getMonth() &&
          itemDate.getFullYear() === now.getFullYear();
      } else if (timeFilter === "This Year") {
        passesTime = itemDate.getFullYear() === now.getFullYear();
      } else if (timeFilter === "All Time") {
        passesTime = true; // Show all orders
      }
      let passesTab = true;
      if (activeTab === "Pending Orders")
        passesTab = item.status === "In Process";
      else if (activeTab === "Shipped Orders")
        passesTab = item.status === "Shipped";
      else if (activeTab === "Delivered Orders")
        passesTab = item.status === "Delivered";
      else if (activeTab === "Cancelled Orders")
        passesTab = item.status === "Canceled";
      return passesTime && passesTab;
    });
  }, [orders, activeTab, timeFilter]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage) || 1;
  const currentItems = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const StatusBadge = ({ status }) => {
    const styles = {
      Delivered: "text-[#22C55E] px-3 py-1 rounded-full",
      Shipped: "text-[#2F80ED] px-3 py-1 rounded-full",
      "In Process": "text-[#0A1857]  px-3 py-1 rounded-full",
      Canceled: "text-[#FF6B6B]  px-3 py-1 rounded-full",
    };
    const icons = {
      Delivered: (
        <img
          src={delievered}
          alt="delievered"
          className="inline mr-1 text-lg"
        />
      ),
      Shipped: (
        <img src={inprocess} alt="Shipped" className="inline mr-1 text-lg" />
      ),
      "In Process": (
        <img src={inprocess} alt="In Process" className="inline mr-1 text-lg" />
      ),
      Canceled: (
        <img src={cancelled} alt="cancelled" className="inline mr-1 text-lg" />
      ),
    };
    return (
      <span
        className={`text-sm font-medium flex items-center w-fit ${styles[status]}`}
      >
        {icons[status]}
        {status}
      </span>
    );
  };

  return (
    <>
      {!selectedOrder ? (
        <div className="w-full">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-xl font-medium text-[#0A1857] font-[Inter]">
              All Orders
            </h1>
            <div className="relative" ref={dropdownRef}>
              <button
                className="flex items-center gap-2 bg-[#0A1857] text-white rounded-full px-6 py-2 text-sm font-medium font-[Inter] shadow-none focus:outline-none"
                style={{ minWidth: 0 }}
                onClick={() => setIsDropdownOpen((open) => !open)}
              >
                {timeFilter}
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M4.66675 6.66667L8.00008 10L11.3334 6.66667"
                    stroke="white"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 z-10 bg-white border rounded-lg shadow-lg py-2 min-w-[140px]">
                  {["All Time", "This Week", "This Month", "This Year"].map((option) => (
                    <button
                      key={option}
                      onClick={() => {
                        setTimeFilter(option);
                        setIsDropdownOpen(false);
                        setCurrentPage(1);
                      }}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${
                        timeFilter === option ? "bg-gray-50 text-[#0A1857] font-medium" : "text-gray-700"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center min-h-[300px]">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0A1857]"></div>
            </div>
          ) : (
            <div className="bg-white rounded-[20px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
              {/* Tabs */}
              <div className="font-[Inter] flex border-b border-gray-100 px-8 pt-6">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => {
                      setActiveTab(tab);
                      setCurrentPage(1);
                    }}
                    className={`pb-4 px-6 text-sm transition-all relative whitespace-nowrap ${
                      activeTab === tab
                        ? "text-[#0A1857] font-semibold"
                        : "text-[#8D98AF] font-medium hover:text-gray-600"
                    }`}
                  >
                    {tab}
                    {activeTab === tab && (
                      <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#0A1857]" />
                    )}
                  </button>
                ))}
              </div>

              {/* Table Content */}
              <div className="overflow-x-auto no-scrollbar px-4">
                <table className="w-full text-left border-collapse ">
                  <thead>
                    <tr className="font-[Inter] text-nowrap text-[#0A1857] text-[13px] tracking-wider border-b border-[#F1F1F5]">
                      <th className="px-8 py-6 font-medium">SL. Order ID</th>
                      <th className="px-8 py-6 font-medium">
                        <img
                          src={customer}
                          alt="customer"
                          className="inline text-lg mb-1 mr-2"
                        />
                        Customer name
                      </th>
                      <th className="px-8 py-6 font-medium">
                        <img
                          src={date}
                          alt="date"
                          className="inline text-lg mb-1 mr-2"
                        />
                        Date
                      </th>
                      <th className="px-8 py-6 font-medium">
                        <img
                          src={productIcon}
                          alt="product name"
                          className="inline text-lg mb-1 mr-2"
                        />
                        Product Name
                      </th>
                      <th className="px-8 py-6 font-medium">$ Price</th>
                      <th className="px-8 py-6 font-medium">
                        <img
                          src={status}
                          alt="status"
                          className="inline text-lg mb-1 mr-2"
                        />
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="font-[Inter] text-nowrap divide-y divide-gray-50">
                    {currentItems.length > 0 ? (
                      currentItems.map((item, index) => {
                        return (
                          <tr
                            onClick={() => setSelectedOrder(item)}
                            key={item.id}
                            className="hover:bg-gray-50/50 transition-colors border-b border-[#F1F1F5] cursor-pointer"
                          >
                            <td className="px-8 py-5 font-normal text-[#0A1857] text-[13px]">
                              <span className="mr-4 text-[#0A1857] font-medium tabular-nums">
                                {item.sl}
                              </span>{" "}
                              {item.orderId}
                            </td>
                            <td className="px-8 py-5">
                              <div className="flex items-center gap-3">
                                <div className="relative border-[0.49px] flex items-center justify-center w-8.25 h-8.25 rounded-full border-[#0000001A]">
                                  <img
                                    src={item.profile}
                                    className="w-6 h-6 rounded-full"
                                    alt={item.customer}
                                  />
                                  <span className="absolute w-2 h-2 rounded-full bottom-0 right-0 bg-[#02C875] border border-white"></span>
                                </div>
                                <div>
                                  <div className="text-[12px] font-medium text-[#0A1857]">
                                    {item.customer}
                                  </div>
                                  <div className="text-[10px] text-[#8D98AF] font-normal">
                                    Customer {item.customerId}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-8 py-5 text-[13px] text-[#0A1857]">
                              {item.date}
                            </td>
                            <td className="px-8 py-5 text-[13px] text-[#0A1857]">
                              {item.product}
                            </td>
                            <td className="px-8 py-5 text-[13px] text-[#0A1857]">
                              ${item.price}
                            </td>
                            <td className="px-8 py-5 font-normal">
                              <StatusBadge status={item.status} />
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td
                          colSpan="6"
                          className="py-20 text-center text-gray-400 font-medium"
                        >
                          No orders found for this period.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="font-[Inter] p-8 flex flex-col md:flex-row justify-between items-center border-t border-gray-50 gap-6">
                <p className="text-[13px] text-[#0A1857]">
                  Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                  {Math.min(currentPage * itemsPerPage, filteredData.length)}{" "}
                  Items
                </p>

                <div className="flex items-center gap-3">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="p-2 hover:bg-gray-100 rounded-lg text-[#8D98AF] disabled:opacity-80 disabled:cursor-not-allowed"
                  >
                    <IoIosArrowDown className="text-2xl rotate-90" />
                  </button>

                  <div className="font-[Inter] flex gap-1">
                    {[...Array(totalPages)].map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setCurrentPage(i + 1)}
                        className={`w-9 h-9 rounded-full text-[13.71px] transition-all ${
                          currentPage === i + 1
                            ? "bg-[#0A1857] text-white shadow-md "
                            : "text-[#8D98AF] hover:bg-gray-100"
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    className="p-2 hover:bg-gray-100 rounded-lg text-[#8D98AF] disabled:opacity-80 disabled:cursor-not-allowed"
                  >
                    <IoIosArrowDown className="text-2xl rotate-270" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ================= ORDER DETAILS ================= */
        <OrderDetail
          order={selectedOrder}
          onBack={() => setSelectedOrder(null)}
          onStatusUpdate={(orderId, newStatus) => {
            // Update the order in the local state
            setOrders(prev => prev.map(o => 
              o.id === orderId 
                ? { ...o, status: newStatus === "Cancelled" ? "Canceled" : newStatus }
                : o
            ));
            // Update selectedOrder status
            setSelectedOrder(prev => ({
              ...prev,
              status: newStatus === "Cancelled" ? "Canceled" : newStatus
            }));
          }}
          onDelete={(orderId) => {
            // Remove the deleted order from state
            setOrders(prev => prev.filter(o => o.id !== orderId));
            setSelectedOrder(null);
          }}
        />
      )}
    </>
  );
};

export default Orders;
