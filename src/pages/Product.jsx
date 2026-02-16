import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { prod1, prod2 } from "../assets";
import EditProduct from "../components/Products/EditProduct";
import { productService } from "../services";

const Product = () => {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [view, setView] = useState("table");
  const [editingProduct, setEditingProduct] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setIsLoading(true);
    try {
      const data = await productService.getProducts();
      if (data) {
        // Only show approved products in the All Products list
        const approvedProducts = data.filter(p => p.approval_status === 'Approved');
        setProducts(
          approvedProducts.map((p) => ({
            id: p.id,
            product_id: p.product_id,
            name: p.name,
            sub: p.subtitle || "",
            subtitle: p.subtitle || "",
            description: p.description || "",
            orders: p.total_orders || 0,
            price: p.price || 0,
            regularPrice: p.price || 0,
            salePrice: p.sale_price || 0,
            discount: p.discount || 0,
            tax: p.tax || 0,
            shippingAmount: p.delivery_charge || 0,
            deliveryCharge: p.delivery_charge || 0,
            weight: p.weight || 0,
            skuNumber: p.sku || "",
            category: p.category?.name || "Uncategorized",
            category_id: p.category_id || null,
            stockStatus: p.stock_status || "In Stock",
            stockQuantity: p.stock || 0,
            stock:
              p.stock > 100
                ? "More than 100"
                : p.stock > 50
                  ? "More than 50"
                  : `${p.stock || 0} items`,
            image: p.media?.[0]?.url || prod1,
            // Variant fields (top level for display)
            bandSize: p.band_size || "",
            cupSize: p.cup_size || "",
            size: p.size || "",
            color: p.color || "",
            // Variant fields (nested for EditProduct form)
            variants: {
              clothingSize: p.size || "",
              bandSize: p.band_size || "",
              cupSize: p.cup_size || "",
              absorbency: p.absorbency || "",
              volume: p.volume || "",
              packSize: p.pack_size || "",
            },
            media:
              p.media?.map((m) => ({
                id: m.id,
                name: m.name || "image.png",
                size: m.size || "0kb",
                url: m.url,
              })) || [],
          })),
        );
      }
    } catch (err) {
      console.error("Error loading products:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditClick = (product) => {
    setEditingProduct(product);
    setView("edit");
  };

  const handleAddNew = () => {
    setEditingProduct({
      id: null,
      name: "",
      sub: "",
      subtitle: "",
      description: "",
      orders: 0,
      price: "",
      regularPrice: "",
      discount: "",
      tax: "",
      shippingAmount: "",
      category: "Clothing",
      category_id: null,
      stockStatus: "In Stock",
      stockQuantity: "0",
      stock: "0",
      weight: "",
      bandSize: "",
      cupSize: "",
      size: "",
      color: "",
      variants: {
        clothingSize: "",
        bandSize: "",
        cupSize: "",
        absorbency: "",
        volume: "",
        packSize: "",
      },
      media: [],
    });
    setView("edit");
  };

  // Helper to get category_id by name
  const getCategoryIdByName = async (categoryName) => {
    if (!categoryName) return null;
    try {
      const categories = await productService.getProductCategories();
      const category = categories?.find((c) => c.name === categoryName);
      return category?.id || null;
    } catch (err) {
      console.error("Error fetching categories:", err);
      return null;
    }
  };

  const handleSave = async (updatedProduct) => {
    try {
      // Always get category_id from category name to handle category changes
      let categoryId = null;
      if (updatedProduct.category) {
        categoryId = await getCategoryIdByName(updatedProduct.category);
      }
      // Fallback to existing category_id if lookup fails
      if (!categoryId) {
        categoryId = updatedProduct.category_id;
      }

      // Parse prices
      const regularPrice =
        parseFloat(updatedProduct.regularPrice || updatedProduct.price) || 0;
      const salePrice = parseFloat(updatedProduct.salePrice) || 0;

      // Auto-calculate discount percentage from regular price to sale price
      let discount = parseFloat(updatedProduct.discount) || 0;
      if (regularPrice > 0 && salePrice > 0 && salePrice < regularPrice) {
        discount = Math.round(
          ((regularPrice - salePrice) / regularPrice) * 100,
        );
      }

      const productData = {
        name: updatedProduct.name || "",
        subtitle: updatedProduct.sub || updatedProduct.subtitle || "",
        description: updatedProduct.description || "",
        price: regularPrice,
        sale_price: salePrice || null,
        discount: discount || null,
        tax: parseFloat(updatedProduct.tax) || null,
        delivery_charge:
          parseFloat(
            updatedProduct.shippingAmount || updatedProduct.deliveryCharge,
          ) || null,
        weight: parseFloat(updatedProduct.weight) || null,
        category_id: categoryId,
        stock_status: updatedProduct.stockStatus || "In Stock",
        stock: parseInt(updatedProduct.stockQuantity) || 0,
        sku: updatedProduct.skuNumber || null,
        band_size:
          updatedProduct.bandSize || updatedProduct.variants?.bandSize || null,
        cup_size:
          updatedProduct.cupSize || updatedProduct.variants?.cupSize || null,
        size:
          updatedProduct.size || updatedProduct.variants?.clothingSize || null,
        color: updatedProduct.color || null,
        absorbency: updatedProduct.variants?.absorbency || null,
        volume: updatedProduct.variants?.volume || null,
        pack_size: updatedProduct.variants?.packSize || null,
      };

      // Get media files that are new (have File objects)
      const newMediaFiles = updatedProduct.mediaFiles || [];
      // Get media IDs that need to be deleted
      const deletedMediaIds = updatedProduct.deletedMediaIds || [];

      if (updatedProduct.id) {
        // Delete removed media files first
        for (const mediaId of deletedMediaIds) {
          try {
            await productService.deleteProductMedia(mediaId);
          } catch (deleteErr) {
            console.error("Error deleting media:", deleteErr);
          }
        }
        
        await productService.updateProduct(updatedProduct.id, productData);
        // Upload new media files if any
        for (const file of newMediaFiles) {
          await productService.addProductMedia(updatedProduct.id, file);
        }
      } else {
        await productService.createProduct(productData, newMediaFiles);
      }
      await loadProducts();
      toast.success("Product saved successfully!");
      setView("table");
    } catch (err) {
      console.error("Error saving product:", err);
      toast.error("Error saving product: " + (err.message || "Unknown error"));
    }
  };

  const handleDelete = async (id) => {
    if (!id) {
      setView("table");
      return;
    }
    try {
      await productService.deleteProduct(id);
      await loadProducts();
      toast.success("Product deleted successfully!");
      setView("table");
    } catch (err) {
      console.error("Error deleting product:", err);
      toast.error("Error deleting product");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0A1857]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen font-[Poppins]">
      {view === "table" ? (
        <ProductList
          products={products}
          onEdit={handleEditClick}
          onAdd={handleAddNew}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
        />
      ) : (
        <EditProduct
          product={editingProduct}
          onSave={handleSave}
          onCancel={() => setView("table")}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
};

// --- SUB-COMPONENT: PRODUCT LIST (TABLE VIEW) ---
const ProductList = ({
  products,
  onEdit,
  onAdd,
  currentPage,
  setCurrentPage,
}) => {
  const itemsPerPage = 7;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = products.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(products.length / itemsPerPage) || 1;

  return (
    <div className="">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-medium text-[#0A1857] font-[IBM_Plex_Sans]">
          All Products
        </h1>
        <button
          onClick={onAdd}
          className="bg-[#0A1857] text-white px-6 py-2.5 rounded-full text-sm"
        >
          Add new product
        </button>
      </div>
      <div className="bg-white rounded-[20px] shadow-sm p-6">
        <div className="mb-8">
          <h1 className="text-xl text-[#050F24] font-[IBM_Plex_Sans] font-medium">
            Top Selling Product
          </h1>
          <p className="text-[#6F757E] text-sm mt-1">
            {products.length === 0
              ? "No products found. Add your first product to get started."
              : "All the product that are available on your store are showing with their detail, price and other info"}
          </p>
        </div>
        <div className="overflow-x-scroll no-scrollbar rounded-[20px] p-4 shadow-md shadow-[#00000026]">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[#0A1857] font-[IBM_Plex_Sans] text-base font-medium border-b border-[#E1E1E1]">
                <td className="pb-4 px-4">Product</td>
                <td className="pb-4 px-4">ID no</td>
                <td className="pb-4 px-4">Orders</td>
                <td className="pb-4 px-4">Price</td>
                <td className="pb-4 px-4">Category</td>
                <td className="pb-4 px-4">Stock</td>
              </tr>
            </thead>
            <tbody>
              {currentItems.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-gray-400">
                    No products found
                  </td>
                </tr>
              ) : (
                currentItems.map((product) => (
                  <tr
                    key={product.id}
                    onClick={() => onEdit(product)}
                    className="font-[Poppins] hover:bg-gray-50 cursor-pointer border-b border-gray-50"
                  >
                    <td className="w-max text-nowrap py-4 pl-4 flex items-center gap-4">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-[40px] h-[40px] object-cover rounded-full"
                      />
                      <div>
                        <div className="text-[#0A1857] text-sm">
                          {product.name}
                        </div>
                        <div className="text-xs text-[#6F757E]">
                          {product.sub}
                        </div>
                      </div>
                    </td>
                    <td className="text-nowrap py-4 px-4 text-[#6F757E] text-sm">
                      {product.skuNumber || (typeof product.id === "string"
                        ? product.id.slice(0, 8)
                        : product.id)}
                    </td>
                    <td className="text-nowrap py-4 px-4 text-[#6F757E] text-sm">
                      {product.orders}
                    </td>
                    <td className="text-nowrap py-4 px-4 text-sm">
                      {product.salePrice > 0 ? (
                        <>
                          <span className="text-green-600 font-medium">
                            ${product.salePrice}
                          </span>
                          <span className="text-[#6F757E] line-through ml-2 text-xs">
                            ${product.price}
                          </span>
                        </>
                      ) : (
                        <span className="text-[#6F757E]">${product.price}</span>
                      )}
                    </td>
                    <td className="text-nowrap py-4 px-4 text-[#6F757E] text-sm">
                      {product.category}
                    </td>
                    <td className="text-nowrap py-4 px-4 text-[#6F757E] text-sm">
                      {product.stock}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <hr className="w-full text-[#E1E1E1]" />
        <div className="font-[Poppins] mt-6 pb-8 flex justify-between items-center">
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
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1 text-sm text-[#6F757E]"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Product;
