import { supabase, uploadFile } from "../lib/supabase";

// ============================================
// NUTRITION PHASES
// ============================================

export const getNutritionPhases = async () => {
  const { data, error } = await supabase
    .from("nutrition_phases")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return data;
};

export const updateNutritionPhase = async (id, updates) => {
  const { data, error } = await supabase
    .from("nutrition_phases")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const createNutritionPhase = async (phaseData, imageFile = null) => {
  let imageUrl = null;

  if (imageFile) {
    const path = `nutrition/phases/${Date.now()}-${imageFile.name}`;
    imageUrl = await uploadFile("images", path, imageFile);
  }

  const insertData = {
    name: phaseData.name,
    description: phaseData.description,
  };

  // Only add image if uploaded
  if (imageUrl) {
    insertData.image = imageUrl;
  }

  const { data, error } = await supabase
    .from("nutrition_phases")
    .insert(insertData)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateNutritionPhaseImage = async (id, file) => {
  const path = `nutrition/${id}-${Date.now()}.${file.name.split(".").pop()}`;
  const url = await uploadFile("images", path, file);
  return updateNutritionPhase(id, { image: url });
};

export const deleteNutritionPhase = async (id) => {
  // Delete all food groups for this phase first
  await supabase.from("food_groups").delete().eq("phase_id", id);
  
  const { error } = await supabase
    .from("nutrition_phases")
    .delete()
    .eq("id", id);

  if (error) throw error;
};

// ============================================
// REGIONS
// ============================================

export const getRegions = async () => {
  const { data, error } = await supabase
    .from("regions")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return data;
};

export const createRegion = async (regionData) => {
  const { data, error } = await supabase
    .from("regions")
    .insert(regionData)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateRegion = async (id, updates) => {
  const { data, error } = await supabase
    .from("regions")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const deleteRegion = async (id) => {
  // Delete associated food groups and key foods first
  const { data: foodGroups } = await supabase
    .from("food_groups")
    .select("id")
    .eq("region_id", id);

  if (foodGroups && foodGroups.length > 0) {
    const fgIds = foodGroups.map(fg => fg.id);
    await supabase.from("key_foods").delete().in("food_group_id", fgIds);
    await supabase.from("food_groups").delete().eq("region_id", id);
  }

  const { error } = await supabase.from("regions").delete().eq("id", id);
  if (error) throw error;
};

// ============================================
// FOOD GROUPS
// ============================================

export const getFoodGroups = async (phaseId = null, regionId = null) => {
  let query = supabase
    .from("food_groups")
    .select("*")
    .order("sort_order", { ascending: true });

  if (phaseId) query = query.eq("phase_id", phaseId);
  if (regionId) query = query.eq("region_id", regionId);

  const { data, error } = await query;
  if (error) throw error;
  return data;
};

export const createFoodGroup = async (foodGroupData) => {
  const { data, error } = await supabase
    .from("food_groups")
    .insert(foodGroupData)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateFoodGroup = async (id, updates) => {
  const { data, error } = await supabase
    .from("food_groups")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const deleteFoodGroup = async (id) => {
  const { error } = await supabase.from("food_groups").delete().eq("id", id);

  if (error) throw error;
};

// ============================================
// KEY FOODS
// ============================================

export const getKeyFoods = async (phaseId = null, regionId = null) => {
  // First get food groups for this phase/region, then get their key foods
  let foodGroupQuery = supabase.from("food_groups").select("id");
  
  if (phaseId) foodGroupQuery = foodGroupQuery.eq("phase_id", phaseId);
  if (regionId) foodGroupQuery = foodGroupQuery.eq("region_id", regionId);
  
  const { data: foodGroups, error: fgError } = await foodGroupQuery;
  if (fgError) throw fgError;
  
  if (!foodGroups || foodGroups.length === 0) {
    return [];
  }
  
  const foodGroupIds = foodGroups.map(fg => fg.id);
  
  const { data, error } = await supabase
    .from("key_foods")
    .select("*")
    .in("food_group_id", foodGroupIds)
    .order("sort_order", { ascending: true });
    
  if (error) throw error;
  return data;
};

export const getKeyFoodsByFoodGroup = async (foodGroupId) => {
  const { data, error } = await supabase
    .from("key_foods")
    .select("*")
    .eq("food_group_id", foodGroupId)
    .order("sort_order", { ascending: true });
    
  if (error) throw error;
  return data;
};

export const createKeyFood = async (keyFoodData) => {
  const { data, error } = await supabase
    .from("key_foods")
    .insert(keyFoodData)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateKeyFood = async (id, updates) => {
  const { data, error } = await supabase
    .from("key_foods")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const deleteKeyFood = async (id) => {
  const { error } = await supabase.from("key_foods").delete().eq("id", id);

  if (error) throw error;
};

// ============================================
// NUTRITION SETTINGS
// ============================================

export const getNutritionSettings = async () => {
  const { data, error } = await supabase.from("nutrition_settings").select("*");

  if (error) throw error;

  return data.reduce((acc, item) => {
    acc[item.key] = item.value;
    return acc;
  }, {});
};

export const updateNutritionSetting = async (key, value) => {
  const { data, error } = await supabase
    .from("nutrition_settings")
    .upsert(
      { key, value, updated_at: new Date().toISOString() },
      { onConflict: 'key' }
    )
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Upload meal image to storage
export const uploadMealImage = async (file) => {
  const fileName = `meals/${Date.now()}-${file.name}`;
  return await uploadFile("images", fileName, file);
};

// Upload region image to storage
export const uploadRegionImage = async (file) => {
  const fileName = `nutrition/regions/${Date.now()}-${file.name}`;
  return await uploadFile("images", fileName, file);
};

// Export as object for convenient imports
export const nutritionService = {
  getPhases: getNutritionPhases,
  createPhase: createNutritionPhase,
  updatePhase: updateNutritionPhase,
  updatePhaseImage: updateNutritionPhaseImage,
  deletePhase: deleteNutritionPhase,
  getRegions,
  createRegion,
  updateRegion,
  deleteRegion,
  getFoodGroups,
  createFoodGroup,
  updateFoodGroup,
  deleteFoodGroup,
  getKeyFoods,
  createKeyFood,
  updateKeyFood,
  deleteKeyFood,
  getSettings: getNutritionSettings,
  updateSettings: async (settings) => {
    await updateNutritionSetting("page_title", settings.page_title);
    await updateNutritionSetting("page_description", settings.page_description);
  },
  updateSetting: updateNutritionSetting,
  uploadMealImage,
  uploadRegionImage,
};
