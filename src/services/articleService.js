import { supabase, uploadFile } from "../lib/supabase";

// ============================================
// ARTICLE CATEGORIES
// ============================================

export const getArticleCategories = async () => {
  const { data, error } = await supabase
    .from("article_categories")
    .select("*")
    .order("name", { ascending: true });

  if (error) throw error;
  return data;
};

export const createArticleCategory = async (categoryData) => {
  const { data, error } = await supabase
    .from("article_categories")
    .insert(categoryData)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const deleteArticleCategory = async (id) => {
  // First check if any articles use this category
  const { data: articles } = await supabase
    .from("articles")
    .select("id")
    .eq("category_id", id)
    .limit(1);

  if (articles && articles.length > 0) {
    throw new Error("Cannot delete category that has articles. Remove or reassign articles first.");
  }

  const { error } = await supabase
    .from("article_categories")
    .delete()
    .eq("id", id);

  if (error) throw error;
};

// ============================================
// ARTICLES
// ============================================

export const getArticles = async (categoryId = null, isDraft = null) => {
  let query = supabase
    .from("articles")
    .select(
      `
      *,
      category:article_categories(*)
    `,
    )
    .order("created_at", { ascending: false });

  if (categoryId) query = query.eq("category_id", categoryId);
  if (isDraft !== null) query = query.eq("is_draft", isDraft);

  const { data, error } = await query;
  if (error) throw error;
  return data;
};

export const getArticleById = async (id) => {
  const { data, error } = await supabase
    .from("articles")
    .select(
      `
      *,
      category:article_categories(*)
    `,
    )
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
};

export const createArticle = async (
  articleData,
  thumbnailFile,
  articleImageFile,
) => {
  let thumbnailUrl = null;
  let articleImageUrl = null;

  if (thumbnailFile) {
    const path = `articles/thumbnails/${Date.now()}-${thumbnailFile.name}`;
    thumbnailUrl = await uploadFile("articles", path, thumbnailFile);
  }

  if (articleImageFile) {
    const path = `articles/images/${Date.now()}-${articleImageFile.name}`;
    articleImageUrl = await uploadFile("articles", path, articleImageFile);
  }

  const { data, error } = await supabase
    .from("articles")
    .insert({
      ...articleData,
      thumbnail: thumbnailUrl,
      article_image: articleImageUrl,
      published_at: articleData.is_draft ? null : new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateArticle = async (
  id,
  updates,
  thumbnailFile,
  articleImageFile,
) => {
  let thumbnailUrl = updates.thumbnail;
  let articleImageUrl = updates.article_image;

  if (thumbnailFile) {
    const path = `articles/thumbnails/${Date.now()}-${thumbnailFile.name}`;
    thumbnailUrl = await uploadFile("articles", path, thumbnailFile);
  }

  if (articleImageFile) {
    const path = `articles/images/${Date.now()}-${articleImageFile.name}`;
    articleImageUrl = await uploadFile("articles", path, articleImageFile);
  }

  const { data, error } = await supabase
    .from("articles")
    .update({
      ...updates,
      thumbnail: thumbnailUrl,
      article_image: articleImageUrl,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const deleteArticle = async (id) => {
  const { error } = await supabase.from("articles").delete().eq("id", id);

  if (error) throw error;
};

export const publishArticle = async (id) => {
  const { data, error } = await supabase
    .from("articles")
    .update({
      is_draft: false,
      published_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Export as object for convenient imports
export const articleService = {
  getCategories: getArticleCategories,
  createCategory: createArticleCategory,
  deleteCategory: deleteArticleCategory,
  getArticles,
  getArticleById,
  createArticle,
  updateArticle,
  deleteArticle,
  publishArticle,
};
