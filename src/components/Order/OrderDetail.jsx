import React, { useState } from "react";
import { IoArrowBack } from "react-icons/io5";
import { FaTrash } from "react-icons/fa";
import { orderService } from "../../services";
import toast from "react-hot-toast";

const OrderDetails = ({ order, onBack, onStatusUpdate, onDelete }) => {
  const [currentStatus, setCurrentStatus] = useState(order?.status || "In Process");
  const [isUpdating, setIsUpdating] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const statusOptions = ["In Process", "Shipped", "Delivered", "Cancelled"];

  const handleStatusChange = async (newStatus) => {
    if (newStatus === currentStatus) return;
    
    setIsUpdating(true);
    try {
      await orderService.updateOrderStatus(order.rawData?.id || order.id, newStatus);
      setCurrentStatus(newStatus);
      toast.success(`Order status updated to ${newStatus}`);
      if (onStatusUpdate) {
        onStatusUpdate(order.id, newStatus);
      }
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Failed to update order status");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) {
      toast.error("Please confirm deletion by checking the checkbox");
      return;
    }
    
    setIsDeleting(true);
    try {
      await orderService.deleteOrder(order.rawData?.id || order.id);
      toast.success("Order deleted successfully");
      if (onDelete) {
        onDelete(order.rawData?.id || order.id);
      }
      onBack();
    } catch (error) {
      console.error("Error deleting order:", error);
      toast.error("Failed to delete order");
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Delivered": return "bg-green-100 text-green-700 border-green-300";
      case "Shipped": return "bg-blue-100 text-blue-700 border-blue-300";
      case "Cancelled": return "bg-red-100 text-red-700 border-red-300";
      default: return "bg-yellow-100 text-yellow-700 border-yellow-300";
    }
  };

  // Get product info from order
  const product = order?.rawData?.product || {};
  const customer = order?.rawData?.customer || {};
  const productImage = product?.media?.[0]?.url || "https://via.placeholder.com/300x200?text=Product";

  return (
    <div>
      {/* Page Title */}
      <div className="flex items-center gap-3 pb-4">
        <button
          onClick={onBack}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <IoArrowBack className="text-xl text-[#0A1857]" />
        </button>
        <h1 className="text-xl font-medium text-[#0A1857] font-[IBM_Plex_Sans]">
          Order Details
        </h1>
      </div>

      <div className="bg-white grid grid-cols-1 lg:grid-cols-3 gap-6 rounded-[20px]">
        {/* LEFT SECTION */}
        <div className="lg:col-span-2 space-y-6 ">
          {/* Order Status Update */}
          <div className="py-4 px-6 border-b border-gray-100">
            <h2 className="text-lg font-[Poppins] font-semibold text-[#171725] mb-4">
              Update Order Status
            </h2>
            <div className="flex flex-wrap gap-3">
              {statusOptions.map((status) => (
                <button
                  key={status}
                  onClick={() => handleStatusChange(status)}
                  disabled={isUpdating}
                  className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                    currentStatus === status
                      ? getStatusColor(status) + " ring-2 ring-offset-2 ring-[#0A1857]"
                      : "bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200"
                  } ${isUpdating ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                >
                  {status}
                </button>
              ))}
            </div>
            <p className="text-sm text-gray-500 mt-3">
              Current Status: <span className={`font-medium px-2 py-1 rounded ${getStatusColor(currentStatus)}`}>{currentStatus}</span>
            </p>
          </div>

          {/* Order Items */}
          <div className=" py-4 px-6">
            <h2 className="text-lg font-[Poppins] font-semibold text-[#171725] mb-4">
              Order Items
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="font-[Poppins] border-[0.45px] border-[#0000001A] rounded-[9px] p-4 gap-4">
                <img
                  src={productImage}
                  alt={order?.product || product?.name || "Product"}
                  className="w-full h-48 rounded-md object-contain bg-gray-50"
                />

                <div className="flex flex-col justify-between pt-2">
                  <p className="text-base text-[#0A1857] font-semibold">
                    Order No: <span>{order?.orderId || order?.rawData?.order_id || "#N/A"}</span>
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center justify-between gap-6">
                      <p className="text-sm text-[#000000]/50 mt-1">{product?.color || "N/A"}</p>
                      <p className="text-sm text-[#000000]/50 mt-1">{product?.size || "N/A"}</p>
                    </div>
                    <p className="text-base font-semibold text-[#0A1857]">
                      ${order?.price || 0}
                    </p>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    {order?.product || product?.name || "Product Name"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Billing & Shipping */}
          <div className="font-[Poppins] rounded-xl px-6 py-4">
            <h2 className="text-lg font-semibold text-[#171725] mb-4">
              Billing & Shipping Details
            </h2>

            <div className="grid grid-cols-1 gap-6 text-sm">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#0A1857] text-sm">Product Price</span>
                  <span className="text-[#0A1857] font-bold">${order?.price || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#0A1857] text-sm">Shipping Fee</span>
                  <span className="text-[#0A1857] font-bold">${product?.delivery_charge || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#0A1857] text-sm">Tax</span>
                  <span className="text-[#0A1857] font-bold">${product?.tax || 0}</span>
                </div>
                <div className="flex justify-between border-t-[0.49px] border-t-[#00000033] pt-2">
                  <span className="text-[#0A1857] text-sm">Total Order Value</span>
                  <span className="text-[#0A1857] font-bold">
                    ${(parseFloat(order?.price || 0) + parseFloat(product?.delivery_charge || 0) + parseFloat(product?.tax || 0)).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Shipping Tracking Number */}
              <div className="flex justify-between border-t-[0.49px] border-t-[#00000033] pt-2">
                <span className="text-[#0A1857] text-sm">Shipping Tracking Number</span>
                <span className="text-[#0A1857] font-bold text-sm">
                  {order?.rawData?.tracking_number || order?.trackingNumber || "Not available"}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <p className="flex flex-col text-[#171725] text-lg font-semibold">
                  <span className="text-[#0A1857] text-sm font-normal">
                    Order ID:
                  </span>{" "}
                  {order?.rawData?.order_id || order?.orderId || "N/A"}
                </p>
                <p className="flex flex-col text-[#171725] text-lg font-semibold">
                  <span className="text-[#0A1857] text-sm font-normal">
                    Order Date:
                  </span>{" "}
                  {order?.date || "N/A"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT SECTION - Customer Information */}
        <div className="font-[Poppins] border border-[#0000001A] rounded-[10px] p-6 h-fit my-4">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-medium text-[#0A1857]">
              Customer Information
            </h2>
            <span className="text-[#B5B5BE] text-xl">⋯</span>
          </div>

          <div className="flex flex-col items-center text-center">
            <div className="rounded-full p-2 border-[4px] border-[#0A1857]">
              {order?.profile ? (
                <img
                  src={order.profile}
                  alt="customer"
                  className="w-[120px] h-[120px] rounded-full object-cover"
                />
              ) : (
                <div className="w-[120px] h-[120px] rounded-full bg-gray-200 flex items-center justify-center text-4xl text-gray-500">
                  {(order?.customer || customer?.name || "C").charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <h3 className="mt-4 font-semibold text-lg text-[#0A1857]">
              {order?.customer || customer?.name || "Customer Name"}
            </h3>
            <p className="text-base text-[#8D98AF] mt-1">
              {customer?.email || "customer@email.com"}
            </p>
            <p className="text-base text-[#8D98AF] mt-1">
              {customer?.phone || "N/A"}
            </p>
          </div>

          <div className="mt-6 pt-4 text-base space-y-4">
            <div className="mb-4">
              <p className="font-medium text-[#0A1857]">Customer ID</p>
              <p className="text-[#8D98AF] text-sm mt-3">
                {order?.customerId || customer?.customer_id || "N/A"}
              </p>
            </div>

            <div>
              <p className="font-medium text-[#0A1857]">Order Status</p>
              <p className={`text-sm mt-3 px-3 py-1 rounded-full w-fit ${getStatusColor(currentStatus)}`}>
                {currentStatus}
              </p>
            </div>
          </div>

          {/* Delete Order Section */}
          <div className="mt-6 pt-4 border-t border-gray-200">
            <p className="font-medium text-red-600 mb-3">Danger Zone</p>
            <div className="flex items-center gap-2 mb-3">
              <input
                type="checkbox"
                id="confirmDelete"
                checked={confirmDelete}
                onChange={(e) => setConfirmDelete(e.target.checked)}
                className="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
              />
              <label htmlFor="confirmDelete" className="text-sm text-gray-600">
                I confirm I want to delete this order
              </label>
            </div>
            <button
              onClick={handleDelete}
              disabled={isDeleting || !confirmDelete}
              className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-white transition-all ${
                confirmDelete
                  ? "bg-red-600 hover:bg-red-700 cursor-pointer"
                  : "bg-gray-400 cursor-not-allowed"
              } ${isDeleting ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <FaTrash className="text-sm" />
              {isDeleting ? "Deleting..." : "Delete Order"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
