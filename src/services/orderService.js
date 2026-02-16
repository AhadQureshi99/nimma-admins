import { supabase } from "../lib/supabase";

// ============================================
// CUSTOMERS
// ============================================

export const getCustomers = async () => {
  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
};

export const getCustomerById = async (id) => {
  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
};

export const createCustomer = async (customerData) => {
  // Generate customer ID
  const { data: countData } = await supabase
    .from("customers")
    .select("id", { count: "exact", head: true });

  const customerId = `CART${String((countData?.count || 0) + 8450).padStart(4, "0")}`;

  const { data, error } = await supabase
    .from("customers")
    .insert({
      ...customerData,
      customer_id: customerId,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

// ============================================
// ORDERS
// ============================================

export const getOrders = async (
  status = null,
  dateFrom = null,
  dateTo = null,
) => {
  let query = supabase
    .from("orders")
    .select(
      `
      *,
      customer:customers(*),
      product:products(*, media:product_media(*))
    `,
    )
    .order("order_date", { ascending: false });

  if (status && status !== "All Orders") {
    query = query.eq("status", status);
  }

  if (dateFrom) {
    query = query.gte("order_date", dateFrom);
  }

  if (dateTo) {
    query = query.lte("order_date", dateTo);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
};

export const getOrderById = async (id) => {
  const { data, error } = await supabase
    .from("orders")
    .select(
      `
      *,
      customer:customers(*),
      product:products(*)
    `,
    )
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
};

// Generate a unique shipping tracking number
const generateTrackingNumber = () => {
  const prefix = 'NMA';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
};

export const createOrder = async (orderData) => {
  // Generate order ID
  const orderId = `#${Math.floor(100000 + Math.random() * 900000)}`;
  // Generate unique tracking number
  const trackingNumber = generateTrackingNumber();

  const { data, error } = await supabase
    .from("orders")
    .insert({
      ...orderData,
      order_id: orderId,
      tracking_number: trackingNumber,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateOrderStatus = async (id, status) => {
  const { data, error } = await supabase
    .from("orders")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const getOrderStats = async () => {
  const { data: orders, error } = await supabase
    .from("orders")
    .select("status");

  if (error) throw error;

  const stats = {
    total: orders.length,
    delivered: orders.filter((o) => o.status === "Delivered").length,
    inProcess: orders.filter((o) => o.status === "In Process").length,
    canceled: orders.filter((o) => o.status === "Canceled").length,
  };

  return stats;
};

export const deleteOrder = async (id) => {
  const { error } = await supabase
    .from("orders")
    .delete()
    .eq("id", id);

  if (error) throw error;
  return true;
};

// Export as object for convenient imports
export const orderService = {
  getCustomers,
  getCustomerById,
  createCustomer,
  getOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  getOrderStats,
  deleteOrder,
};
