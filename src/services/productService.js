import { supabase, uploadFile } from "../lib/supabase";

// ============================================
// PRODUCT CATEGORIES
// ============================================

export const getProductCategories = async () => {
  const { data, error } = await supabase
    .from("product_categories")
    .select("*")
    .order("name", { ascending: true });

  if (error) throw error;
  return data;
};

export const createProductCategory = async (categoryData) => {
  const { data, error } = await supabase
    .from("product_categories")
    .insert(categoryData)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// ============================================
// PRODUCTS
// ============================================

export const getProducts = async (categoryId = null) => {
  let query = supabase
    .from("products")
    .select(
      `
      *,
      category:product_categories(*),
      media:product_media(*)
    `,
    )
    .order("created_at", { ascending: false });

  if (categoryId) query = query.eq("category_id", categoryId);

  const { data, error } = await query;
  if (error) throw error;
  return data;
};

export const getProductById = async (id) => {
  const { data, error } = await supabase
    .from("products")
    .select(
      `
      *,
      category:product_categories(*),
      media:product_media(*)
    `,
    )
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
};

export const createProduct = async (productData, mediaFiles = []) => {
  // Generate unique product ID using timestamp + random string
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  const productId = `EL-${timestamp}${random}`;

  const { data, error } = await supabase
    .from("products")
    .insert({
      ...productData,
      product_id: productId,
    })
    .select()
    .single();

  if (error) throw error;

  // Upload media files
  if (mediaFiles.length > 0) {
    for (let i = 0; i < mediaFiles.length; i++) {
      const file = mediaFiles[i];
      const path = `products/${data.id}/${Date.now()}-${file.name}`;
      const url = await uploadFile("products", path, file);

      await supabase.from("product_media").insert({
        product_id: data.id,
        name: file.name,
        size: `${Math.round(file.size / 1024)}kb`,
        url: url,
        is_primary: i === 0,
        sort_order: i,
      });
    }
  }

  return getProductById(data.id);
};

export const updateProduct = async (id, updates) => {
  const { data, error } = await supabase
    .from("products")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const deleteProduct = async (id) => {
  // Delete media first
  await supabase.from("product_media").delete().eq("product_id", id);

  const { error } = await supabase.from("products").delete().eq("id", id);

  if (error) throw error;
};

// ============================================
// PRODUCT MEDIA
// ============================================

export const addProductMedia = async (productId, file, isPrimary = false) => {
  const path = `products/${productId}/${Date.now()}-${file.name}`;
  const url = await uploadFile("products", path, file);

  const { data, error } = await supabase
    .from("product_media")
    .insert({
      product_id: productId,
      name: file.name,
      size: `${Math.round(file.size / 1024)}kb`,
      url: url,
      is_primary: isPrimary,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const deleteProductMedia = async (mediaId) => {
  const { error } = await supabase
    .from("product_media")
    .delete()
    .eq("id", mediaId);

  if (error) throw error;
};

// ============================================
// PRODUCT APPROVAL STATUS
// ============================================

export const updateApprovalStatus = async (productId, status) => {
  const { data, error } = await supabase
    .from("products")
    .update({ 
      approval_status: status,
      updated_at: new Date().toISOString() 
    })
    .eq("id", productId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Export as object for convenient imports
export const productService = {
  getProductCategories,
  createProductCategory,
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  addProductMedia,
  deleteProductMedia,
  updateApprovalStatus,
};
