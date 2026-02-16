import React, { useState, useEffect } from "react";
import { FaTrash } from "react-icons/fa";
import { productService, authService } from "../../services";
import toast from "react-hot-toast";

function Status() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [updatingId, setUpdatingId] = useState(null);
  const itemsPerPage = 7;

  // Check if current admin is superadmin
  const currentAdmin = authService.getCurrentAdmin();
  const isSuperAdmin = currentAdmin?.role?.toLowerCase() === "superadmin";

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setIsLoading(true);
    try {
      const data = await productService.getProducts();
      setProducts(
        data.map((p) => ({
          id: p.id, // Keep real UUID for database operations
          displayId: `EL-${String(p.id).slice(0, 5).toUpperCase()}`,
          name: p.name,
          sub: p.description?.substring(0, 20) || "Product",
          orders: p.total_orders || 0,
          price: p.price || 0,
          category: p.category?.name || "General",
          stock:
            p.stock > 100
              ? "More than 100"
              : p.stock > 50
                ? "More than 50"
                : "Less than 50",
          image: p.media?.[0]?.url || null,
          status: p.approval_status || "Pending",
        })),
      );
    } catch (err) {
      console.error("Error loading products:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (productId, newStatus) => {
    setUpdatingId(productId);
    try {
      await productService.updateApprovalStatus(productId, newStatus);
      setProducts(prev => prev.map(p => 
        p.id === productId ? { ...p, status: newStatus } : p
      ));
      toast.success(`Product status updated to ${newStatus}`);
    } catch (err) {
      console.error("Error updating status:", err);
      toast.error("Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm("Are you sure you want to delete this rejected product?")) return;
    try {
      await productService.deleteProduct(productId);
      setProducts(prev => prev.filter(p => p.id !== productId));
      toast.success("Product deleted successfully");
    } catch (err) {
      console.error("Error deleting product:", err);
      toast.error("Failed to delete product");
    }
  };

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = products.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(products.length / itemsPerPage) || 1;

  const StatusBadge = ({ status }) => {
    const styles = {
      Pending: "text-[#FD8517]",
      Approved: "text-[#40E725]",
      Rejected: "text-[#FF0000]",
    };
    return <span className={` ${styles[status]}`}>{status}</span>;
  };
  return (
    <div>
      <h1 className="text-xl font-medium text-[#0A1857] font-[IBM_Plex_Sans] mb-6">
        Approvals
      </h1>

      {isLoading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0A1857]"></div>
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-[20px] shadow-md shadow-[#00000026] p-8 text-center text-gray-400">
          No products found
        </div>
      ) : (
        /* Table Section */
        <div className="bg-white overflow-x-scroll no-scrollbar rounded-[20px] shadow-md shadow-[#00000026] p-5">
          <table className="w-full text-left">
            <thead className="">
              <tr className="text-[#0A1857] text-base font-medium font-[IBM_Plex_Sans] border-b border-[#E1E1E1]">
                <th className="pb-4 pl-4 px-4">Product</th>
                <th className="pb-4 px-4">ID no</th>
                <th className="pb-4 px-4">Orders</th>
                <th className="pb-4 px-4">Price</th>
                <th className="pb-4">Category</th>
                <th className="pb-4">Stock</th>
                <th className="pb-4">Status</th>
                <th className="pb-4 px-4">Actions</th>
              </tr>
            </thead>
            <tbody className="font-[Poppins] divide-y divide-gray-50">
              {currentItems.map((product, index) => (
                <tr
                  key={product.id || index}
                  className="group hover:bg-gray-50 transition-colors"
                >
                  <td className="py-4 pl-4 flex items-center gap-4">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-[40px] h-[40px] object-cover rounded-full"
                      />
                    ) : (
                      <div className="w-[40px] h-[40px] bg-gray-200 rounded-full flex items-center justify-center text-gray-500 text-sm">
                        {product.name?.charAt(0) || "P"}
                      </div>
                    )}

                    <div>
                      <div className="text-[#0A1857] text-sm">
                        {product.name}
                      </div>
                      <div className="text-xs text-[#6F757E]">
                        {product.sub}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-[#6F757E] text-sm">
                    {product.displayId}
                  </td>
                  <td className="py-4 px-4 text-[#6F757E] text-sm">
                    {product.orders}
                  </td>
                  <td className="py-4 px-4 text-[#6F757E] text-sm">
                    ${product.price}
                  </td>
                  <td className="py-4 px-4 text-[#6F757E] text-sm">
                    {product.category}
                  </td>
                  <td className="py-4 text-[#6F757E] text-sm">
                    {product.stock}
                  </td>
                  <td className="py-4 text-sm">
                    <StatusBadge status={product.status} />
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      {isSuperAdmin && (
                        <select
                          value={product.status}
                          onChange={(e) => handleStatusChange(product.id, e.target.value)}
                          disabled={updatingId === product.id}
                          className={`text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#0A1857] ${
                            updatingId === product.id ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
                          }`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Approved">Approved</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      )}
                      {product.status === "Rejected" && (
                        <button
                          onClick={() => handleDeleteProduct(product.id)}
                          className="flex items-center gap-1 bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg text-sm transition-colors"
                          title="Delete rejected product"
                        >
                          <FaTrash className="text-xs" />
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <hr className="w-full text-[#E1E1E1]" />
          {/* Pagination Footer */}
          <div className="font-[Poppins] mt-6 pb-8  flex justify-between items-center">
            <span className="text-xs text-[#6F757E]">
              Showing {currentItems.length} of {products.length} products
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 text-sm text-[#6F757E]"
              >
                Prev
              </button>

              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-8 h-8 rounded-full text-sm font-medium transition-colors ${
                    currentPage === i + 1
                      ? "bg-[#0A1857] text-white"
                      : "bg-[#F5F5F5] text-[#0A1857] hover:bg-gray-200"
                  }`}
                >
                  {i + 1}
                </button>
              ))}

              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="px-3 py-1 text-sm text-[#6F757E]"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Status;
