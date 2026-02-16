import { supabase } from "../lib/supabase";
import { format, subDays, startOfMonth, endOfMonth } from "date-fns";

// ============================================
// DAILY STATS
// ============================================

export const getDailyStats = async (startDate, endDate) => {
  const { data, error } = await supabase
    .from("daily_stats")
    .select("*")
    .gte("date", startDate)
    .lte("date", endDate)
    .order("date", { ascending: true });

  if (error) throw error;
  return data;
};

export const getMonthlyStats = async () => {
  const start = format(startOfMonth(new Date()), "yyyy-MM-dd");
  const end = format(endOfMonth(new Date()), "yyyy-MM-dd");
  return getDailyStats(start, end);
};

export const getWeeklyStats = async () => {
  const start = format(subDays(new Date(), 7), "yyyy-MM-dd");
  const end = format(new Date(), "yyyy-MM-dd");
  return getDailyStats(start, end);
};

// ============================================
// GET SALES BY CATEGORY
// ============================================

export const getSalesByCategory = async () => {
  try {
    // Get all orders
    const { data: orders, error: ordersError } = await supabase
      .from("orders")
      .select("*");

    if (ordersError) {
      console.error("Error fetching orders:", ordersError);
      return [];
    }

    if (!orders || orders.length === 0) {
      console.warn("No orders found in database");
      return [];
    }

    console.log("Total orders:", orders.length);

    // Get products with their categories
    const { data: products, error: productsError } = await supabase
      .from("products")
      .select("id, name, category_id");

    if (productsError) {
      console.error("Error fetching products:", productsError);
      return [];
    }

    // Get product categories
    const { data: categories, error: categoriesError } = await supabase
      .from("product_categories")
      .select("id, name");

    if (categoriesError) {
      console.error("Error fetching categories:", categoriesError);
      return [];
    }

    // Create maps for quick lookup
    const productMap = {};
    const categoryMap = {};

    if (products) {
      products.forEach((p) => {
        productMap[p.id] = p;
      });
    }

    if (categories) {
      categories.forEach((c) => {
        categoryMap[c.id] = c.name;
      });
    }

    // Define colors for categories
    const categoryColors = {
      "NIIMA Fit": "#FF8901",
      "NIIMA Care": "#2F80ED",
      Subscriptions: "#5AC8FA",
    };

    // Group sales by category
    const categorySales = {};

    orders.forEach((order) => {
      let categoryName = "Uncategorized";

      if (order.product_id && productMap[order.product_id]) {
        const product = productMap[order.product_id];
        if (product.category_id && categoryMap[product.category_id]) {
          categoryName = categoryMap[product.category_id];
        }
      }

      if (!categorySales[categoryName]) {
        categorySales[categoryName] = {
          name: categoryName,
          total: 0,
          color: categoryColors[categoryName] || "#6C63FF",
        };
      }

      const price = parseFloat(order.price) || 0;
      categorySales[categoryName].total += price;
    });

    // Calculate percentages and prepare for chart
    const totalSales = Object.values(categorySales).reduce(
      (sum, cat) => sum + cat.total,
      0,
    );

    const result = Object.values(categorySales)
      .sort((a, b) => b.total - a.total)
      .map((category) => ({
        name: category.name,
        value: totalSales > 0 ? Math.round((category.total / totalSales) * 100) : 0,
        displayValue: `$${category.total.toFixed(2)}`,
        percent: `${totalSales > 0 ? Math.round((category.total / totalSales) * 100) : 0}%`,
        color: category.color,
      }));

    console.log("Sales by category result:", result);
    return result;
  } catch (err) {
    console.error("Error in getSalesByCategory:", err);
    return [];
  }
};

// ============================================
// DASHBOARD OVERVIEW
// ============================================

export const getDashboardOverview = async () => {
  // Get orders stats
  const { data: orders, error: ordersError } = await supabase
    .from("orders")
    .select("price, status, order_date");

  if (ordersError) throw ordersError;

  // Get customers count
  const { count: customersCount, error: customersError } = await supabase
    .from("customers")
    .select("id", { count: "exact", head: true });

  if (customersError) throw customersError;

  // Get subscribers stats
  const { data: subscribers, error: subscribersError } = await supabase
    .from("subscribers")
    .select("status, lifetime_value");

  if (subscribersError) throw subscribersError;

  // Get sales by category
  let salesByCategory = [];
  try {
    salesByCategory = await getSalesByCategory();
  } catch (err) {
    console.error("Error fetching sales by category:", err);
  }

  // Calculate totals
  const totalSales = (orders || []).reduce(
    (sum, o) => sum + (parseFloat(o.price) || 0),
    0,
  );
  const totalOrders = (orders || []).length;
  const deliveredOrders = (orders || []).filter((o) => o.status === "Delivered").length;
  const activeSubscribers = (subscribers || []).filter(
    (s) => s.status === "Active",
  ).length;

  // Generate revenue data for chart (last 14 days)
  const revenueData = [];
  const ordersByDate = {};
  
  // Group orders by full date (YYYY-MM-DD)
  (orders || []).forEach((order) => {
    if (order.order_date) {
      const dateKey = format(new Date(order.order_date), "yyyy-MM-dd");
      const price = parseFloat(order.price) || 0;
      if (!ordersByDate[dateKey]) {
        ordersByDate[dateKey] = { total: price, count: 1 };
      } else {
        ordersByDate[dateKey].total += price;
        ordersByDate[dateKey].count += 1;
      }
    }
  });

  // Create chart data for last 14 days
  for (let i = 13; i >= 0; i--) {
    const date = subDays(new Date(), i);
    const dateKey = format(date, "yyyy-MM-dd");
    const day = format(date, "dd");
    const dayData = ordersByDate[dateKey];
    revenueData.push({
      day,
      min: 0,
      max: dayData ? dayData.total : 0,
      active: i === 0, // Today is active
    });
  }

  // Calculate MRR from active subscribers
  const mrr = (subscribers || [])
    .filter((s) => s.status === "Active")
    .reduce((sum, s) => sum + (parseFloat(s.lifetime_value) || 0) / 12, 0);

  return {
    // For StatsOverview - use expected field names
    revenue: totalSales,
    totalSales,
    totalOrders,
    deliveredOrders,
    totalUsers: customersCount || 0,
    totalCustomers: customersCount || 0,
    activeSubscribers,
    totalSubscribers: (subscribers || []).length,
    mrr: Math.round(mrr),
    salesByCategory,
    revenueData,
    // Placeholder change percentages (can be calculated from historical data)
    revenueChange: 0,
    ordersChange: 0,
    usersChange: 0,
    subscribersChange: 0,
    mrrChange: 0,
  };
};

// ============================================
// REVENUE BY PLATFORM
// ============================================

export const getRevenueByPlatform = async () => {
  const { data, error } = await supabase
    .from("subscribers")
    .select("platform, lifetime_value");

  if (error) throw error;

  const byPlatform = {
    IOS: 0,
    Android: 0,
    Web: 0,
  };

  data.forEach((s) => {
    const platform = s.platform || "Web";
    byPlatform[platform] =
      (byPlatform[platform] || 0) + (parseFloat(s.lifetime_value) || 0);
  });

  const total = Object.values(byPlatform).reduce((sum, val) => sum + val, 0);

  return Object.entries(byPlatform).map(([name, value]) => ({
    name,
    value,
    percentage: total > 0 ? Math.round((value / total) * 100) : 0,
  }));
};

// ============================================
// LATEST ORDERS
// ============================================

export const getLatestOrders = async (limit = 10) => {
  const { data, error } = await supabase
    .from("orders")
    .select(
      `
      *,
      customer:customers(*)
    `,
    )
    .order("order_date", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data;
};

// ============================================
// CHART DATA
// ============================================

export const getChartData = async (period = "week") => {
  let startDate;
  const endDate = new Date();

  switch (period) {
    case "week":
      startDate = subDays(endDate, 7);
      break;
    case "month":
      startDate = subDays(endDate, 30);
      break;
    case "year":
      startDate = subDays(endDate, 365);
      break;
    default:
      startDate = subDays(endDate, 7);
  }

  const { data, error } = await supabase
    .from("orders")
    .select("price, order_date")
    .gte("order_date", startDate.toISOString())
    .lte("order_date", endDate.toISOString())
    .order("order_date", { ascending: true });

  if (error) throw error;

  // Group by date
  const grouped = {};
  data.forEach((order) => {
    const date = format(new Date(order.order_date), "MMM dd");
    grouped[date] = (grouped[date] || 0) + (parseFloat(order.price) || 0);
  });

  return Object.entries(grouped).map(([name, value]) => ({
    name,
    value: Math.round(value),
  }));
};

// ============================================
// UPDATE DAILY STATS (Run via cron or trigger)
// ============================================

export const updateDailyStats = async (date = new Date()) => {
  const dateStr = format(date, "yyyy-MM-dd");
  const startOfDay = `${dateStr}T00:00:00`;
  const endOfDay = `${dateStr}T23:59:59`;

  // Get orders for the day
  const { data: orders } = await supabase
    .from("orders")
    .select("price, status")
    .gte("order_date", startOfDay)
    .lte("order_date", endOfDay);

  // Get new customers for the day
  const { count: newCustomers } = await supabase
    .from("customers")
    .select("id", { count: "exact", head: true })
    .gte("created_at", startOfDay)
    .lte("created_at", endOfDay);

  // Get active subscriptions
  const { count: activeSubscriptions } = await supabase
    .from("subscribers")
    .select("id", { count: "exact", head: true })
    .eq("status", "Active");

  // Get revenue by platform
  const { data: subscribers } = await supabase
    .from("subscribers")
    .select("platform, lifetime_value")
    .gte("created_at", startOfDay)
    .lte("created_at", endOfDay);

  const revenueByPlatform = { IOS: 0, Android: 0, Web: 0 };
  subscribers?.forEach((s) => {
    const platform = s.platform || "Web";
    revenueByPlatform[platform] =
      (revenueByPlatform[platform] || 0) + (parseFloat(s.lifetime_value) || 0);
  });

  const stats = {
    date: dateStr,
    total_sales:
      orders?.reduce((sum, o) => sum + (parseFloat(o.price) || 0), 0) || 0,
    total_orders: orders?.length || 0,
    new_customers: newCustomers || 0,
    active_subscriptions: activeSubscriptions || 0,
    revenue_ios: revenueByPlatform.IOS,
    revenue_android: revenueByPlatform.Android,
    revenue_web: revenueByPlatform.Web,
  };

  const { data, error } = await supabase
    .from("daily_stats")
    .upsert(stats)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Export as object for convenient imports
export const dashboardService = {
  getDailyStats,
  getMonthlyStats,
  getWeeklyStats,
  getDashboardOverview,
  getDashboardStats: getDashboardOverview, // alias
  getRevenueByPlatform,
  getSalesByCategory,
  getLatestOrders,
  getChartData,
  updateDailyStats,
};
