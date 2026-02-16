import { supabase, uploadFile } from "../lib/supabase";

// ============================================
// CYCLE PHASES
// ============================================

export const getCyclePhases = async () => {
  const { data, error } = await supabase
    .from("cycle_phases")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return data;
};

export const updateCyclePhase = async (id, updates) => {
  const { data, error } = await supabase
    .from("cycle_phases")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateCyclePhaseImage = async (id, file) => {
  const path = `phases/${id}-${Date.now()}.${file.name.split(".").pop()}`;
  const url = await uploadFile("images", path, file);
  return updateCyclePhase(id, { image: url });
};

// ============================================
// EXERCISE TYPES
// ============================================

export const getExerciseTypes = async () => {
  const { data, error } = await supabase
    .from("exercise_types")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return data;
};

// ============================================
// EXERCISES
// ============================================

export const getExercises = async (typeId = null) => {
  let query = supabase
    .from("exercises")
    .select(
      `
      *,
      exercise_type:exercise_types(*)
    `,
    )
    .order("created_at", { ascending: false });

  if (typeId) {
    query = query.eq("exercise_type_id", typeId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
};

export const getExercisesByPhase = async (phaseId) => {
  const { data, error } = await supabase
    .from("phase_exercises")
    .select(
      `
      *,
      exercise:exercises(
        *,
        exercise_type:exercise_types(*)
      )
    `,
    )
    .eq("phase_id", phaseId)
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return data.map((pe) => ({ ...pe.exercise, phase_exercise_id: pe.id }));
};

export const createExercise = async (
  exerciseData,
  thumbnailFile,
  videoFile,
) => {
  let thumbnailUrl = null;
  let videoUrl = null;

  console.log("createExercise called with:", exerciseData);

  // Upload to existing buckets
  if (thumbnailFile) {
    try {
      const path = `${Date.now()}-${thumbnailFile.name}`;
      console.log("Uploading thumbnail to:", path);
      thumbnailUrl = await uploadFile("thumbnails", path, thumbnailFile);
      console.log("Thumbnail uploaded:", thumbnailUrl);
    } catch (err) {
      console.error("Thumbnail upload failed:", err);
      throw new Error(`Thumbnail upload failed: ${err.message}`);
    }
  }

  if (videoFile) {
    try {
      const path = `${Date.now()}-${videoFile.name}`;
      console.log("Uploading video to:", path);
      videoUrl = await uploadFile("videos", path, videoFile);
      console.log("Video uploaded:", videoUrl);
    } catch (err) {
      console.error("Video upload failed:", err);
      throw new Error(`Video upload failed: ${err.message}`);
    }
  }

  console.log("Inserting exercise into database...");
  const { data, error } = await supabase
    .from("exercises")
    .insert({
      exercise_type_id: exerciseData.exercise_type_id || null,
      name: exerciseData.name,
      duration: exerciseData.duration || null,
      equipment: exerciseData.equipment || null,
      thumbnail: thumbnailUrl,
      video_url: videoUrl,
    })
    .select()
    .single();

  if (error) {
    console.error("Database insert error:", error);
    throw error;
  }
  
  console.log("Exercise created successfully:", data);
  return data;
};

export const updateExercise = async (id, updates) => {
  const { data, error } = await supabase
    .from("exercises")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const deleteExercise = async (id) => {
  const { error } = await supabase.from("exercises").delete().eq("id", id);

  if (error) throw error;
};

// ============================================
// PHASE EXERCISES (Junction)
// ============================================

export const addExerciseToPhase = async (
  phaseId,
  exerciseId,
  sortOrder = 0,
) => {
  const { data, error } = await supabase
    .from("phase_exercises")
    .insert({
      phase_id: phaseId,
      exercise_id: exerciseId,
      sort_order: sortOrder,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const removeExerciseFromPhase = async (phaseExerciseId) => {
  const { error } = await supabase
    .from("phase_exercises")
    .delete()
    .eq("id", phaseExerciseId);

  if (error) throw error;
};

// ============================================
// FITNESS SETTINGS
// ============================================

export const getFitnessSettings = async () => {
  const { data, error } = await supabase.from("fitness_settings").select("*");

  if (error) throw error;

  // Convert array to object
  return data.reduce((acc, item) => {
    acc[item.key] = item.value;
    return acc;
  }, {});
};

export const updateFitnessSetting = async (key, value) => {
  console.log("Saving fitness setting:", key, value);
  const { data, error } = await supabase
    .from("fitness_settings")
    .upsert(
      { key, value, updated_at: new Date().toISOString() },
      { onConflict: "key" },
    )
    .select()
    .single();

  if (error) {
    console.error("Error saving fitness setting:", error);
    throw error;
  }
  console.log("Saved successfully:", data);
  return data;
};

// Export as object for convenient imports
export const fitnessService = {
  getPhases: getCyclePhases,
  updatePhase: updateCyclePhase,
  updatePhaseImage: updateCyclePhaseImage,
  getExerciseTypes,
  getExercises,
  getExercisesByPhase,
  createExercise,
  updateExercise,
  deleteExercise,
  addExerciseToPhase,
  removeExerciseFromPhase,
  getSettings: getFitnessSettings,
  updateSetting: updateFitnessSetting,
};
