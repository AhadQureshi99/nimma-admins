import React, { useState, useEffect } from "react";
import { editIcon3, more, trash, cust1 } from "../../assets";
import { IoMdArrowDropdown } from "react-icons/io";
import { orderService } from "../../services/orderService";
import OrderDetail from "../Order/OrderDetail";
import toast from "react-hot-toast";

function LatestOrders() {
  const [orders, setOrders] = useState([]);
  const [rawOrders, setRawOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    loadLatestOrders();
  }, []);

  const loadLatestOrders = async () => {
    try {
      setIsLoading(true);
      const data = await orderService.getOrders();
      setRawOrders(data || []);
      // Get only the latest 10 orders
      const latestOrders = (data || []).slice(0, 10).map((order, idx) => ({
        id: order.id,
        name: order.product_name || order.product?.name || "Unknown Product",
        qty: `x1`,
        date: order.order_date
          ? new Date(order.order_date).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : "N/A",
        revenue: `$${(parseFloat(order.price) || 0).toFixed(2)}`,
        profit: `$${((parseFloat(order.price) || 0) * 0.2).toFixed(2)}`,
        status: order.status || "In Process",
        image: order.product?.media?.[0]?.url || null,
        rawData: order,
      }));
      setOrders(latestOrders);
    } catch (error) {
      console.error("Error loading latest orders:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditClick = (order) => {
    // Format order for OrderDetail component
    const formattedOrder = {
      id: order.id,
      orderId: order.rawData?.order_id || `#${order.id.slice(0, 6)}`,
      customer: order.rawData?.customer?.name || "Unknown",
      customerId: order.rawData?.customer?.customer_id || "N/A",
      date: order.date,
      product: order.name,
      price: parseFloat(order.revenue.replace("$", "")) || 0,
      status: order.status,
      profile: order.rawData?.customer?.profile_image || cust1,
      rawData: order.rawData,
    };
    setSelectedOrder(formattedOrder);
  };

  const handleStatusUpdate = (orderId, newStatus) => {
    // Update the order in the local state
    setOrders(prev => prev.map(o => 
      o.id === orderId 
        ? { ...o, status: newStatus }
        : o
    ));
    // Update selectedOrder status
    setSelectedOrder(prev => prev ? ({
      ...prev,
      status: newStatus
    }) : null);
  };

  const handleDelete = async (order) => {
    if (!window.confirm(`Are you sure you want to delete this order?`)) {
      return;
    }
    
    try {
      await orderService.deleteOrder(order.id);
      toast.success("Order deleted successfully");
      // Remove from local state
      setOrders(prev => prev.filter(o => o.id !== order.id));
    } catch (error) {
      console.error("Error deleting order:", error);
      toast.error("Failed to delete order");
    }
  };

  const handleOrderDelete = (orderId) => {
    // Remove from local state when deleted from OrderDetail
    setOrders(prev => prev.filter(o => o.id !== orderId));
    setSelectedOrder(null);
  };

  if (selectedOrder) {
    return (
      <div className="mt-5 mr-3 bg-white rounded-[20px] shadow-md shadow-[#00000026] p-5">
        <OrderDetail
          order={selectedOrder}
          onBack={() => setSelectedOrder(null)}
          onStatusUpdate={handleStatusUpdate}
          onDelete={handleOrderDelete}
        />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="mt-5 mr-3 bg-white rounded-[20px] shadow-md shadow-[#00000026] p-5">
        <h1 className="text-[#0A1857] font-[Inter] text-lg font-medium mb-5 px-1">
          Latest Orders
        </h1>
        <div className="flex justify-center items-center h-40">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0A1857]"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-5 mr-3 bg-white overflow-x-scroll no-scrollbar rounded-[20px] shadow-md shadow-[#00000026] p-5">
      <h1 className="text-[#0A1857] font-[Inter] text-lg font-medium mb-5 px-1">
        Latest Orders
      </h1>
      <table className="w-full px-4 ">
        <thead className="">
          <tr className="text-[#8E95A9]  rounded-tl-lg rounded-tr-lg bg-[#F8F8F8]  text-left text-[13px] font-medium font-[Inter] border-b border-[#E1E1E1]">
            <td className="pb-4 pl-4 px-4 py-4 rounded-tl-lg">
              <div className="flex items-center gap-1">Products</div>
            </td>

            <td className="pb-4 px-4 py-4 ">
              <div className="flex items-center gap-1">
                QTY
                <IoMdArrowDropdown className="text-[#C8CAD8] text-base" />
              </div>
            </td>

            <td className="pb-4 px-4 py-4">
              <div className="flex items-center gap-1">
                Date
                <IoMdArrowDropdown className="text-[#C8CAD8] text-base" />
              </div>
            </td>

            <td className="pb-4 px-4 py-4">
              <div className="flex items-center gap-1">
                Revenue
                <IoMdArrowDropdown className="text-[#C8CAD8] text-base" />
              </div>
            </td>

            <td className="pb-4 px-4 py-4">
              <div className="flex items-center gap-1">
                Net Profit
                <IoMdArrowDropdown className="text-[#C8CAD8] text-base" />
              </div>
            </td>
            <td className="pb-4 px-4 py-4">
              <div className="flex items-center gap-1">
                Status
                <IoMdArrowDropdown className="text-[#C8CAD8] text-base" />
              </div>
            </td>
            <td className="pb-4 px-4 text-right py-4 rounded-tr-lg">
              <div className="flex items-center justify-end gap-1">Actions</div>
            </td>
          </tr>
        </thead>
        <tbody className="font-[Inter] text-right divide-y divide-gray-50">
          {orders.length === 0 ? (
            <tr>
              <td colSpan="7" className="py-8 text-center text-gray-500">
                No orders found
              </td>
            </tr>
          ) : (
            orders.map((item, index) => (
              <tr
                key={item.id || index}
                onClick={() => handleEditClick(item)}
                className="font-[Inter] text-[#555F7E] text-[12.98px] hover:bg-gray-50 transition-colors border-b border-[#E1E1E1] cursor-pointer"
              >
                {/* Product */}
                <td className="py-4 pl-4 flex items-center gap-4">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-9 h-9 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-xs">
                      {item.name.charAt(0)}
                    </div>
                  )}
                  <span className="text-[#555F7E] text-[12.98px]">
                    {item.name}
                  </span>
                </td>

                {/* QTY */}
                <td className="py-4 pr-8">{item.qty}</td>

                {/* Date */}
                <td className="py-4 pr-8">{item.date}</td>

                {/* Revenue */}
                <td className="py-4 pr-8">{item.revenue}</td>

                {/* Profit */}
                <td className="py-4 pr-8">{item.profit}</td>

                {/* Status */}
                <td className="py-4 pr-8">
                  <span
                    className={`px-3 py-1
                  ${
                    item.status === "Pending"
                      ? "text-[#FF392B]"
                      : item.status === "Shipping"
                        ? "text-[#0A1857]"
                        : item.status === "Refund"
                          ? "text-[#FFA000]"
                          : "text-[#279F51]"
                  }`}
                  >
                    {item.status}
                  </span>
                </td>

                {/* Actions */}
                <td className="py-4 px-4" onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-end gap-3 text-[#B0B7C3]">
                    <button
                      onClick={() => handleEditClick(item)}
                      className="hover:opacity-70 transition-opacity cursor-pointer"
                      title="View & Edit Order"
                    >
                      <img src={editIcon3} alt="Edit" />
                    </button>
                    <button 
                      onClick={() => handleDelete(item)}
                      className="hover:opacity-70 transition-opacity cursor-pointer" 
                      title="Delete"
                    >
                      <img src={trash} alt="Delete" />
                    </button>
                    <button 
                      onClick={() => handleEditClick(item)}
                      className="hover:opacity-70 transition-opacity cursor-pointer" 
                      title="More Options"
                    >
                      <img src={more} alt="More" />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default LatestOrders;
