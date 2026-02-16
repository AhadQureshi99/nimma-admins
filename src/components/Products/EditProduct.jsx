import React, { useState, useRef } from "react";
import { FiBox, FiTrash2 } from "react-icons/fi";
import { LuClipboardList, LuPackage } from "react-icons/lu";
import { BsImage } from "react-icons/bs";
import { TbCube } from "react-icons/tb";
import { MdOutlineAttachMoney } from "react-icons/md";
import { IoIosArrowDown } from "react-icons/io";
import { HiOutlinePencil } from "react-icons/hi2";

const EditProduct = ({ product, onSave, onCancel, onDelete }) => {
  const defaultProduct = {
    id: "",
    name: "",
    sub: "",
    description: "",
    skuNumber: "",
    price: "",
    regularPrice: "",
    salePrice: "",
    shippingAmount: "",
    discount: "",
    tax: "",
    tbdTaxStatus: "",
    stockQuantity: "",
    stockStatus: "",
    category: "",
    weight: "",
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
  };

  const [formData, setFormData] = useState({
    ...defaultProduct,
    ...product,
  });

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [newMediaFiles, setNewMediaFiles] = useState([]); // Store actual File objects
  const [deletedMediaIds, setDeletedMediaIds] = useState([]); // Track media to be deleted from DB
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };

      // Auto-calculate discount when regularPrice or salePrice changes
      if (name === "regularPrice" || name === "salePrice") {
        const regularPrice =
          parseFloat(name === "regularPrice" ? value : prev.regularPrice) || 0;
        const salePrice =
          parseFloat(name === "salePrice" ? value : prev.salePrice) || 0;

        if (regularPrice > 0 && salePrice > 0 && salePrice < regularPrice) {
          updated.discount = Math.round(
            ((regularPrice - salePrice) / regularPrice) * 100,
          );
        } else if (salePrice === 0 || salePrice >= regularPrice) {
          updated.discount = 0;
        }
      }

      return updated;
    });
  };

  const handleVariantChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      variants: { ...prev.variants, [name]: value },
    }));
  };

  const handleUpload = (e) => {
    const files = Array.from(e.target.files);

    // Store actual File objects for upload
    setNewMediaFiles((prev) => [...prev, ...files]);

    // Create preview URLs for display
    const newMedia = files.map((file) => ({
      id: Date.now() + Math.random(),
      name: file.name,
      size: `${Math.round(file.size / 1024)} Kb`,
      url: URL.createObjectURL(file),
      isNew: true,
      file: file, // Keep reference to actual file
    }));

    setFormData((prev) => ({
      ...prev,
      media: [...prev.media, ...newMedia],
    }));
  };

  const handleDeleteMedia = (id) => {
    const mediaItem = formData.media.find((m) => m.id === id);
    if (mediaItem?.isNew && mediaItem?.file) {
      // Remove from newMediaFiles array
      setNewMediaFiles((prev) =>
        prev.filter((f) => f.name !== mediaItem.file.name),
      );
    } else if (!mediaItem?.isNew && id) {
      // Track existing media for deletion from database
      setDeletedMediaIds((prev) => [...prev, id]);
    }
    setFormData((prev) => ({
      ...prev,
      media: prev.media.filter((m) => m.id !== id),
    }));
  };

  const handleSaveClick = () => {
    if (typeof onSave !== "function") {
      console.error("onSave is not a function", onSave);
      return;
    }
    setIsSaving(true);
    // Pass mediaFiles and deletedMediaIds to parent for upload/delete
    Promise.resolve(onSave({
      ...formData,
      mediaFiles: newMediaFiles,
      deletedMediaIds: deletedMediaIds,
    })).finally(() => setIsSaving(false));
  };

  const sidebarItems = [
    { icon: <FiBox className="w-4 h-4" />, label: "Product Category" },
    {
      icon: <LuClipboardList className="w-4 h-4" />,
      label: "Inventory Management",
    },
    { icon: <LuPackage className="w-4 h-4" />, label: "Product Information" },
    { icon: <BsImage className="w-4 h-4" />, label: "Media files" },
    { icon: <TbCube className="w-4 h-4" />, label: "Product Variants" },
    { icon: <MdOutlineAttachMoney className="w-4 h-4" />, label: "Pricing" },
    ...(product?.id ? [{ icon: <FiTrash2 className="w-4 h-4" />, label: "Delete product" }] : []),
  ];

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-medium text-[#0A1857] font-[Inter]">
          {product?.id ? "Edit Product" : "Add Product"}
        </h1>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={isSaving}
            className="border border-[#0A1857] text-[#0A1857] px-6 py-2.5 rounded-full text-sm font-[Inter] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveClick}
            disabled={isSaving}
            className="bg-[#0A1857] text-white px-6 py-2.5 rounded-full text-sm font-[Inter] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isSaving && (
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            )}
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Sidebar */}
        <div className="w-56 shrink-0">
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <ul className="space-y-1">
              {sidebarItems.map((item, index) => (
                <li
                  key={index}
                  className="flex items-center gap-3 px-3 py-2.5 text-[#0A1857] text-sm font-medium font-[Inter] rounded-lg hover:bg-gray-50 cursor-pointer"
                >
                  {item.icon}
                  {item.label}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 space-y-6">
          {/* Product Category */}
          <Section title="Product Category">
            <div>
              <div className="flex gap-2 items-center w-full">
                <button
                  type="button"
                  className={`flex-1 py-2 rounded-full font-[Inter] text-sm font-medium transition-colors duration-200 focus:outline-none ${formData.category === "Niima Care" ? "bg-[#0A1857] text-white" : "bg-[#F5F5F5] text-[#6F757E]"}`}
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, category: "Niima Care" }))
                  }
                >
                  Niima Care
                </button>
                <button
                  type="button"
                  className={`flex-1 py-2 rounded-full font-[Inter] text-sm font-medium transition-colors duration-200 focus:outline-none ${formData.category === "Niima Fit" ? "bg-[#0A1857] text-white" : "bg-[#F5F5F5] text-[#6F757E]"}`}
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, category: "Niima Fit" }))
                  }
                >
                  Niima Fit
                </button>
              </div>
            </div>
          </Section>

          {/* Inventory Management */}
          <Section title="Inventory Management">
            <div className="grid grid-cols-2 gap-4">
              <InputField
                label="Stock Quantity"
                name="stockQuantity"
                value={formData.stockQuantity}
                onChange={handleChange}
                type="number"
                placeholder="Enter stock quantity"
              />
              <SelectField
                label="Stock Status"
                name="stockStatus"
                value={formData.stockStatus}
                onChange={handleChange}
                options={["", "In Stock", "Out of Stock"]}
                placeholder="Select stock status"
              />
            </div>
          </Section>

          {/* Product Information */}
          <Section title="Product Information">
            <div className="grid grid-cols-2 gap-4">
              <InputField
                label="Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter product name"
              />
              <InputField
                label="Sku Number"
                name="skuNumber"
                value={formData.skuNumber}
                onChange={handleChange}
                placeholder="Enter SKU number"
              />
            </div>
            <div className="mt-4">
              <label className="text-sm text-[#6F757E] font-[Inter]">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter product description"
                className="w-full mt-2 bg-[#F8F9FA] text-[#6F757E] rounded-2xl px-4 py-3 text-sm focus:outline-none border border-[#E8E8E8] resize-none"
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4 mt-4">
              <InputField
                label="Weight"
                name="weight"
                value={formData.weight}
                onChange={handleChange}
                placeholder="Enter weight"
              />
              <SelectField
                label="Color"
                name="color"
                value={formData.color}
                onChange={handleChange}
                options={[
                  "",
                  "Red",
                  "Blue",
                  "Green",
                  "Yellow",
                  "Black",
                  "White",
                  "Pink",
                  "Purple",
                  "Orange",
                  "Brown",
                  "Grey",
                ]}
                placeholder="Select color"
              />
            </div>
          </Section>

          {/* Media Files */}
          <Section
            title="Media Files"
            action={
              <label className="text-[#555F7E] text-sm cursor-pointer font-[Inter] hover:text-[#0A1857]">
                + Upload files
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleUpload}
                  ref={fileInputRef}
                  className="hidden"
                />
              </label>
            }
          >
            {formData.media?.length === 0 ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-[#0A1857] transition-colors"
              >
                <BsImage className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-sm text-gray-500">
                  Click to upload product images
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  PNG, JPG up to 10MB
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {formData.media.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between p-4 bg-white rounded-xl shadow-sm border border-gray-100"
                  >
                    <div className="flex items-center gap-3">
                      {file.url ? (
                        <img
                          src={file.url}
                          alt={file.name}
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center">
                          <BsImage className="w-5 h-5 text-pink-400" />
                        </div>
                      )}
                      <div>
                        <p className="text-sm text-[#0A1857] font-medium font-[Inter]">
                          {file.name}
                        </p>
                        <p className="text-xs text-[#6F757E]">{file.size}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleDeleteMedia(file.id)}
                        className="w-9 h-9 rounded-full bg-[#F5F5F5] flex items-center justify-center hover:bg-red-100"
                      >
                        <FiTrash2 className="w-4 h-4 text-[#0A1857]" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Section>

          {/* Product Variants */}
          <Section title="Product Variants">
            <div className="grid grid-cols-2 gap-4">
              <InputField
                label="Clothing Size (Leggings, Underwear)"
                name="clothingSize"
                value={formData.variants?.clothingSize || ""}
                onChange={handleVariantChange}
                placeholder="e.g., xs, s, m, l, xl, xxl, xxxl"
              />
              <InputField
                label="Band Size (Bras)"
                name="bandSize"
                value={formData.variants?.bandSize || ""}
                onChange={handleVariantChange}
                placeholder="e.g., 30, 32, 34, 36, 38"
              />
              <InputField
                label="Cup Size (Bras)"
                name="cupSize"
                value={formData.variants?.cupSize || ""}
                onChange={handleVariantChange}
                placeholder="e.g., A, B, C, D, DD"
              />
              <InputField
                label="Absorbency (Pads & Period Underwear)"
                name="absorbency"
                value={formData.variants?.absorbency || ""}
                onChange={handleVariantChange}
                placeholder="e.g., Light, Medium, Heavy, Overnight"
              />
              <InputField
                label="Volume (Feminine Wash)"
                name="volume"
                value={formData.variants?.volume || ""}
                onChange={handleVariantChange}
                placeholder="e.g., 150ml, 200ml, 500ml"
              />
              <InputField
                label="Pack Size (Heating Patches & Tampons)"
                name="packSize"
                value={formData.variants?.packSize || ""}
                onChange={handleVariantChange}
                placeholder="e.g., Single, 3-Pack, 5-Pack, 10-Pack"
              />
            </div>
          </Section>

          {/* Pricing */}
          <Section title="Pricing">
            <div className="grid grid-cols-2 gap-4">
              <InputField
                label="Regular Price"
                name="regularPrice"
                value={formData.regularPrice}
                placeholder="$.55"
                onChange={handleChange}
              />
              <InputField
                label="Shipping Amount"
                name="shippingAmount"
                value={formData.shippingAmount}
                placeholder="$.55"
                onChange={handleChange}
                type="number"
              />
              <InputField
                label="Sale Price"
                name="salePrice"
                value={formData.salePrice}
                placeholder="$.55"
                onChange={handleChange}
              />
              <InputField
                label="Tax"
                name="tax"
                value={formData.tax}
                placeholder="2 %"
                onChange={handleChange}
                type="number"
              />
              <div className="flex flex-col gap-2">
                <label className="text-sm text-[#6F757E] font-[Inter]">
                  Discount
                </label>
                <div className="w-full bg-[#F8F9FA] text-[#6F757E] rounded-full px-4 py-2.5 text-sm border border-[#E8E8E8]">
                  {formData.discount ? `${formData.discount}%` : "0%"}
                  {formData.discount > 0 &&
                    formData.regularPrice &&
                    formData.salePrice &&
                    parseFloat(formData.salePrice) <
                      parseFloat(formData.regularPrice) && (
                      <span className="ml-2 text-green-600">
                        (Save $
                        {(
                          parseFloat(formData.regularPrice) -
                          parseFloat(formData.salePrice)
                        ).toFixed(2)}
                        )
                      </span>
                    )}
                </div>
              </div>
              <SelectField
                label="Tax Status"
                name="tbdTaxStatus"
                value={formData.tbdTaxStatus}
                onChange={handleChange}
                options={["", "Yes", "No"]}
                placeholder="Select tax status"
              />
            </div>
          </Section>

          {/* Delete Product - Only show when editing */}
          {product?.id && (
            <Section title="Delete Product">
              <p className="text-sm text-[#6F757E] font-[Inter] mb-4">
                When you delete your product, you lose access to their previous
                records, and we permanently delete your product data. You can
                cancel the deletion for 14 days.
              </p>
              <div className="flex items-center gap-2 mb-6">
                <input
                  type="checkbox"
                  id="confirmDelete"
                  checked={confirmDelete}
                  onChange={(e) => setConfirmDelete(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300"
                />
                <label
                  htmlFor="confirmDelete"
                  className="text-sm text-[#6F757E] font-[Inter]"
                >
                  Confirm that I want to delete my product.
                </label>
              </div>
              <div className="flex justify-center gap-4">
                <button className="px-8 py-2.5 border border-[#0A1857] text-[#0A1857] rounded-full text-sm font-[Inter]">
                  Learn more
                </button>
                <button
                  onClick={() => confirmDelete && onDelete(formData.id)}
                  className="bg-[#0A1857] text-white px-8 py-2.5 rounded-full text-sm font-[Inter]"
                >
                  Delete
                </button>
              </div>
            </Section>
          )}
        </div>
      </div>
    </div>
  );
};

// Reusable Section Component
const Section = ({ title, children, action }) => (
  <div className="bg-white rounded-xl p-6 shadow-sm">
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-lg font-medium text-[#0A1857] font-[Inter]">
        {title}
      </h2>
      {action}
    </div>
    {children}
  </div>
);

// Reusable Input Field Component
const InputField = ({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder,
}) => (
  <div className="flex flex-col gap-2">
    <label className="text-sm text-[#6F757E] font-[Inter]">{label}</label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="w-full bg-[#F8F9FA] text-[#6F757E] rounded-full px-4 py-2.5 text-sm focus:outline-none border border-[#E8E8E8]"
    />
  </div>
);

// Reusable Select Field Component
const SelectField = ({ label, name, value, onChange, options, placeholder }) => (
  <div className="flex flex-col gap-2">
    {label && (
      <label className="text-sm text-[#6F757E] font-[Inter]">{label}</label>
    )}
    <div className="relative">
      <select
        name={name}
        value={value}
        onChange={onChange}
        className="w-full bg-[#F8F9FA] text-[#6F757E] rounded-full px-4 py-2.5 text-sm focus:outline-none border border-[#E8E8E8] appearance-none cursor-pointer"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option === "" ? (placeholder || "Select...") : option}
          </option>
        ))}
      </select>
      <IoIosArrowDown className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6F757E] pointer-events-none" />
    </div>
  </div>
);

export default EditProduct;
