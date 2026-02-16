import { supabase } from "../lib/supabase";

// ============================================
// SUBSCRIPTION PLANS
// ============================================

export const getSubscriptionPlans = async () => {
  const { data, error } = await supabase
    .from("subscription_plans")
    .select("*")
    .order("price", { ascending: false });

  if (error) throw error;
  return data;
};

export const createSubscriptionPlan = async (planData) => {
  const { data, error } = await supabase
    .from("subscription_plans")
    .insert(planData)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateSubscriptionPlan = async (id, updates) => {
  const { data, error } = await supabase
    .from("subscription_plans")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const deleteSubscriptionPlan = async (id) => {
  const { error } = await supabase
    .from("subscription_plans")
    .delete()
    .eq("id", id);

  if (error) throw error;
};

// ============================================
// SUBSCRIBERS
// ============================================

export const getSubscribers = async (status = null) => {
  let query = supabase
    .from("subscribers")
    .select(
      `
      *,
      customer:customers(*),
      plan:subscription_plans(*)
    `,
    )
    .order("created_at", { ascending: false });

  if (status) {
    query = query.eq("status", status);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
};

export const getSubscriberById = async (id) => {
  const { data, error } = await supabase
    .from("subscribers")
    .select(
      `
      *,
      customer:customers(*),
      plan:subscription_plans(*)
    `,
    )
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
};

export const createSubscriber = async (subscriberData) => {
  const { data, error } = await supabase
    .from("subscribers")
    .insert(subscriberData)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateSubscriberStatus = async (id, status) => {
  const { data, error } = await supabase
    .from("subscribers")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const getSubscriptionStats = async () => {
  const { data: subscribers, error } = await supabase
    .from("subscribers")
    .select("status, lifetime_value");

  if (error) throw error;

  const stats = {
    total: subscribers.length,
    active: subscribers.filter((s) => s.status === "Active").length,
    expired: subscribers.filter((s) => s.status === "Expired").length,
    cancelled: subscribers.filter((s) => s.status === "Cancelled").length,
    pastDue: subscribers.filter((s) => s.status === "Past Due").length,
    totalRevenue: subscribers.reduce(
      (sum, s) => sum + (parseFloat(s.lifetime_value) || 0),
      0,
    ),
  };

  return stats;
};

// Export as object for convenient imports
export const subscriptionService = {
  getPlans: getSubscriptionPlans,
  createPlan: createSubscriptionPlan,
  updatePlan: updateSubscriptionPlan,
  deletePlan: deleteSubscriptionPlan,
  getSubscribers,
  createSubscriber,
  updateSubscriberStatus,
  getStats: getSubscriptionStats,
};
