import { supabase, uploadFile } from "../lib/supabase";

// ============================================
// ADMIN AUTHENTICATION
// ============================================

export const loginAdmin = async (email, password) => {
  try {
    // For simple admin login without Supabase Auth
    // In production, use Supabase Auth or proper password hashing
    const { data, error } = await supabase
      .from("admin_users")
      .select("*")
      .eq("email", email)
      .single();

    if (error || !data) {
      return { data: null, error: "Invalid email or password" };
    }

    // Simple password check (in production, use bcrypt or similar)
    if (data.password_hash !== password) {
      return { data: null, error: "Invalid email or password" };
    }

    // Store user info in localStorage
    localStorage.setItem("adminUser", JSON.stringify(data));

    return { data, error: null };
  } catch (err) {
    return { data: null, error: err.message || "An error occurred during login" };
  }
};

export const logoutAdmin = () => {
  localStorage.removeItem("adminUser");
};

export const getCurrentAdmin = () => {
  const user = localStorage.getItem("adminUser");
  return user ? JSON.parse(user) : null;
};

export const isAuthenticated = () => {
  return !!getCurrentAdmin();
};

// ============================================
// ADMIN PROFILE
// ============================================

export const getAdminProfile = async (id) => {
  const { data, error } = await supabase
    .from("admin_users")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
};

export const updateAdminProfile = async (id, updates) => {
  const { data, error } = await supabase
    .from("admin_users")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  // Update localStorage
  localStorage.setItem("adminUser", JSON.stringify(data));

  return data;
};

export const updateAdminProfileImage = async (id, file) => {
  const path = `profiles/${id}-${Date.now()}.${file.name.split(".").pop()}`;
  const url = await uploadFile("profiles", path, file);
  return updateAdminProfile(id, { profile_image: url });
};

export const updateAdminPassword = async (id, newPassword) => {
  // In production, hash the password before storing
  const { data, error } = await supabase
    .from("admin_users")
    .update({
      password_hash: newPassword,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const deleteAdminAccount = async (id) => {
  const { error } = await supabase.from("admin_users").delete().eq("id", id);

  if (error) throw error;

  logoutAdmin();
};

// ============================================
// CREATE ADMIN (for initial setup)
// ============================================

export const createAdmin = async (adminData) => {
  const { data, error } = await supabase
    .from("admin_users")
    .insert({
      ...adminData,
      password_hash: adminData.password, // In production, hash this
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Export as object for convenient imports
export const authService = {
  login: loginAdmin,
  logout: logoutAdmin,
  getCurrentAdmin,
  isAuthenticated,
  getProfile: getAdminProfile,
  updateProfile: updateAdminProfile,
  updateProfileImage: updateAdminProfileImage,
  updatePassword: updateAdminPassword,
  deleteAccount: deleteAdminAccount,
  createAdmin,
};
