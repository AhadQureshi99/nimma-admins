import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://czshkqmfowvjncnhdmfy.supabase.co";
const supabaseAnonKey = "sb_publishable_mu7RFxfk5HyzslQTyJ9eTw_AHLnnsaT";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Helper functions for file uploads
export const uploadFile = async (bucket, path, file) => {
  console.log(`Uploading to bucket "${bucket}" path "${path}"`, file.name, file.size);
  
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, {
      cacheControl: "3600",
      upsert: true,
    });

  if (error) {
    console.error("Upload error:", error);
    throw error;
  }

  const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(path);

  console.log("Upload successful, public URL:", urlData.publicUrl);
  return urlData.publicUrl;
};

export const deleteFile = async (bucket, path) => {
  const { error } = await supabase.storage.from(bucket).remove([path]);

  if (error) throw error;
};
