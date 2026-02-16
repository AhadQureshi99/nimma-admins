import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { FiSearch, FiMoreHorizontal, FiCamera, FiPlus, FiX } from "react-icons/fi";
import { IoArrowBack } from "react-icons/io5";
import { cycle1 } from "../assets";
import { articleService } from "../services";

function CycleWellness() {
  const [currentView, setCurrentView] = useState("main");
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [articles, setArticles] = useState([]);
  const [articleCategories, setArticleCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [showNewCategoryInput, setShowNewCategoryInput] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  // Add Article form states
  const [articleName, setArticleName] = useState("");
  const [articleCategory, setArticleCategory] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnail, setThumbnail] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [articleImage, setArticleImage] = useState(null);
  const [articleImageFile, setArticleImageFile] = useState(null);

  useEffect(() => {
    loadArticles();
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      console.log("Loading article categories...");
      const data = await articleService.getCategories();
      console.log("Categories loaded from database:", data);
      if (data && data.length > 0) {
        // Remove duplicates by id
        const uniqueCategories = data.filter(
          (cat, index, self) =>
            index === self.findIndex((c) => c.id === cat.id),
        );
        setArticleCategories(uniqueCategories);
      } else {
        console.warn("No categories found in database. Please run the SQL setup.");
      }
    } catch (err) {
      console.error("Error loading categories:", err);
    }
  };

  const loadArticles = async () => {
    setIsLoading(true);
    try {
      const data = await articleService.getArticles();
      if (data) {
        setArticles(
          data.map((a) => ({
            id: a.id,
            category: a.category?.name?.toUpperCase() || "GENERAL",
            category_id: a.category_id,
            title: a.title,
            time: getTimeAgo(a.created_at),
            excerpt: a.excerpt || a.content?.substring(0, 100) + "...",
            image: a.article_image || a.thumbnail || cycle1,
            isDraft: a.is_draft,
            rawData: a,
          })),
        );
      }
    } catch (err) {
      console.error("Error loading articles:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const getTimeAgo = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now - date;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours < 1) return "Just now";
    if (hours < 24) return `${hours} hours ago`;
    if (hours < 48) return "Yesterday";
    return `${Math.floor(hours / 24)} days ago`;
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case "SLEEP":
        return "bg-green-500";
      case "LIFESTYLE":
        return "bg-blue-500";
      case "STRESS":
        return "bg-red-500";
      case "NUTRITION":
        return "bg-orange-500";
      default:
        return "bg-gray-500";
    }
  };

  const handleAddArticle = () => {
    setSelectedArticle(null);
    setArticleName("");
    setArticleCategory("");
    setDescription("");
    setThumbnail(null);
    setThumbnailFile(null);
    setArticleImage(null);
    setArticleImageFile(null);
    setCurrentView("add");
  };

  const handlePublishArticle = async () => {
    if (!articleName || !description) {
      toast.error("Please fill in article name and description");
      return;
    }
    setIsSaving(true);
    try {
      const articleData = {
        title: articleName,
        content: description,
        excerpt: description.substring(0, 150),
        category_id: articleCategory || null,
        is_draft: false,
      };

      if (selectedArticle) {
        await articleService.updateArticle(
          selectedArticle.id,
          articleData,
          thumbnailFile,
          articleImageFile,
        );
      } else {
        await articleService.createArticle(
          articleData,
          thumbnailFile,
          articleImageFile,
        );
      }

      await loadArticles();
      toast.success("Article published successfully!");
      setCurrentView("main");
    } catch (err) {
      console.error("Error saving article:", err);
      toast.error("Error saving article: " + (err.message || "Unknown error"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveAsDraft = async () => {
    setIsSaving(true);
    try {
      const articleData = {
        title: articleName || "Untitled Draft",
        content: description,
        excerpt: description?.substring(0, 150),
        category_id: articleCategory || null,
        is_draft: true,
      };

      if (selectedArticle) {
        await articleService.updateArticle(
          selectedArticle.id,
          articleData,
          thumbnailFile,
          articleImageFile,
        );
      } else {
        await articleService.createArticle(
          articleData,
          thumbnailFile,
          articleImageFile,
        );
      }

      await loadArticles();
      toast.success("Draft saved successfully!");
      setCurrentView("main");
    } catch (err) {
      console.error("Error saving draft:", err);
      toast.error("Error saving draft: " + (err.message || "Unknown error"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteArticle = async () => {
    if (
      selectedArticle &&
      window.confirm("Are you sure you want to delete this article?")
    ) {
      try {
        await articleService.deleteArticle(selectedArticle.id);
        await loadArticles();
        toast.success("Article deleted successfully!");
      } catch (err) {
        console.error("Error deleting article:", err);
        toast.error("Error deleting article");
      }
    }
    setCurrentView("main");
  };

  const handleImageUpload = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      if (type === "thumbnail") {
        setThumbnail(url);
        setThumbnailFile(file);
      } else {
        setArticleImage(url);
        setArticleImageFile(file);
      }
    }
  };

  const filteredArticles = articles.filter((article) => {
    const matchesCategory =
      activeCategory === "All" ||
      article.category?.toUpperCase() === activeCategory.toUpperCase();
    const matchesSearch = article.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const draftCount = articles.filter((a) => a.isDraft).length;

  return (
    <div className="pr-4 min-h-screen p-4">
      {currentView === "main" && (
        <div className="w-full">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-xl font-medium text-[#0A1857] font-[Inter]">
              Cycle Wellness
            </h1>
            <button
              onClick={handleAddArticle}
              className="bg-[#0A1857] text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-[#0A1857]/90 transition-colors"
            >
              Add Article
            </button>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center min-h-[300px]">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0A1857]"></div>
            </div>
          ) : (
            <div className="bg-white rounded-[20px] p-6">
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                {/* Search */}
                <div className="relative flex-1 max-w-md">
                  <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search Article"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A1857]/20"
                  />
                </div>
                <button className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600">
                  Drafts ({draftCount})
                </button>
              </div>

              {/* Category Tabs - Dynamic from database */}
              <div className="flex gap-2 mb-6 flex-wrap items-center">
                <button
                  onClick={() => setActiveCategory("All")}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    activeCategory === "All"
                      ? "bg-[#0A1857] text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  All
                </button>
                {articleCategories.map((cat) => (
                  <div key={cat.id} className="flex items-center gap-1">
                    <button
                      onClick={() => setActiveCategory(cat.name)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                        activeCategory === cat.name
                          ? "bg-[#0A1857] text-white"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {cat.name}
                    </button>
                    <button
                      onClick={async (e) => {
                        e.stopPropagation();
                        if (window.confirm(`Delete category "${cat.name}"? This cannot be undone.`)) {
                          try {
                            await articleService.deleteCategory(cat.id);
                            setArticleCategories(articleCategories.filter(c => c.id !== cat.id));
                            if (activeCategory === cat.name) setActiveCategory("All");
                            toast.success("Category deleted");
                          } catch (err) {
                            toast.error(err.message || "Error deleting category");
                          }
                        }
                      }}
                      className="w-5 h-5 rounded-full flex items-center justify-center bg-gray-200 hover:bg-red-500 hover:text-white text-gray-500 transition-colors"
                      title="Delete category"
                    >
                      <FiX className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Articles Grid */}
              {filteredArticles.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  No articles found. Add your first article to get started.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredArticles.map((article) => (
                    <div
                      key={article.id}
                      className="bg-white border border-gray-100 rounded-xl p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span
                              className={`w-2 h-2 rounded-full ${getCategoryColor(
                                article.category,
                              )}`}
                            ></span>
                            <span className="text-xs text-gray-500 uppercase">
                              {article.category}
                            </span>
                          </div>
                          <h3 className="text-sm font-semibold text-[#0A1857] mb-1 line-clamp-2">
                            {article.title}
                          </h3>
                          <p className="text-xs text-gray-400 mb-2">
                            {article.time}
                          </p>
                          <p className="text-xs text-gray-500 line-clamp-2">
                            {article.excerpt}
                          </p>
                        </div>
                        <div className="w-24 h-20 flex-shrink-0">
                          <img
                            src={article.image}
                            alt={article.title}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end mt-2">
                        <button
                          onClick={() => {
                            setSelectedArticle(article);
                            setArticleName(article.title);
                            setArticleCategory(article.category_id || "");
                            setDescription(
                              article.rawData?.content || article.excerpt,
                            );
                            setArticleImage(article.image);
                            setCurrentView("add");
                          }}
                          className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                        >
                          <FiMoreHorizontal className="text-gray-400" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {currentView === "add" && (
        <div className="w-full">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setCurrentView("main")}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <IoArrowBack className="text-xl text-[#0A1857]" />
              </button>
              <h1 className="text-xl font-medium text-[#0A1857] font-[Inter]">
                Add New Article
              </h1>
            </div>
            <button
              onClick={handleDeleteArticle}
              className="bg-red-500 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-red-600 transition-colors"
            >
              Delete
            </button>
          </div>

          {/* Form */}
          <div className="bg-white rounded-[20px] p-6">
            <div className="flex flex-col lg:flex-row gap-8">
              {/* Left Side */}
              <div className="flex-1 space-y-5">
                {/* Upload Thumbnail */}
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-14 h-14 rounded-full bg-gray-200 overflow-hidden">
                      {thumbnail ? (
                        <img
                          src={thumbnail}
                          alt="Thumbnail"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <FiCamera className="text-gray-400" />
                        </div>
                      )}
                    </div>
                    <input
                      type="file"
                      onChange={(e) => handleImageUpload(e, "thumbnail")}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      accept="image/*"
                    />
                  </div>
                  <span className="text-sm text-blue-500 underline cursor-pointer">
                    Upload Thumbnail
                  </span>
                </div>

                {/* Article Name */}
                <div>
                  <label className="block text-sm font-medium text-[#0A1857] mb-2">
                    Article Name
                  </label>
                  <input
                    type="text"
                    value={articleName}
                    onChange={(e) => setArticleName(e.target.value)}
                    placeholder="Balancing Hormones Naturally"
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A1857]/20"
                  />
                </div>

                {/* Article Category */}
                <div>
                  <label className="block text-sm font-medium text-[#0A1857] mb-2">
                    Article Category
                  </label>
                  {showNewCategoryInput ? (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        placeholder="Enter new category name"
                        className="flex-1 px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A1857]/20"
                        autoFocus
                      />
                      <button
                        onClick={async () => {
                          if (newCategoryName.trim()) {
                            try {
                              const newCat = await articleService.createCategory({ name: newCategoryName.trim() });
                              setArticleCategories([...articleCategories, newCat]);
                              setArticleCategory(newCat.id);
                              setNewCategoryName("");
                              setShowNewCategoryInput(false);
                              toast.success("Category created!");
                            } catch (err) {
                              toast.error("Error creating category");
                            }
                          }
                        }}
                        className="px-4 py-2 bg-[#0A1857] text-white rounded-lg text-sm"
                      >
                        Add
                      </button>
                      <button
                        onClick={() => {
                          setShowNewCategoryInput(false);
                          setNewCategoryName("");
                        }}
                        className="px-4 py-2 border border-gray-200 rounded-lg text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <select
                        value={articleCategory}
                        onChange={(e) => setArticleCategory(e.target.value)}
                        className="flex-1 px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A1857]/20 bg-white"
                      >
                        <option value="">Select a category</option>
                        {articleCategories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => setShowNewCategoryInput(true)}
                        className="px-3 py-2 border border-[#0A1857] text-[#0A1857] rounded-lg hover:bg-gray-50 transition-colors"
                        title="Add new category"
                      >
                        <FiPlus className="text-lg" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-[#0A1857] mb-2">
                    Description
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Growing up, success was always affiliated with those who are Doctors, Lawyers, Dentists, Engineers and executives at large corporations. As someone with high expectations for myself, it was difficult to envision myself taking on a 'non-traditional' career path."
                    rows={6}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A1857]/20 resize-none"
                  />
                </div>
              </div>

              {/* Right Side - Article Image */}
              <div className="lg:w-72">
                <div className="relative border-2 border-dashed border-gray-300 rounded-xl overflow-hidden h-48 cursor-pointer hover:border-[#0A1857] transition-colors">
                  <input
                    type="file"
                    onChange={(e) => handleImageUpload(e, "article")}
                    className="absolute inset-0 opacity-0 cursor-pointer z-10"
                    accept="image/*"
                  />
                  {articleImage ? (
                    <>
                      <img
                        src={articleImage}
                        alt="Article"
                        className="w-full h-full object-cover"
                      />
                      <button className="absolute bottom-2 right-2 bg-[#0A1857] text-white px-3 py-1 rounded text-xs">
                        Edit Image
                      </button>
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <FiCamera className="text-4xl text-gray-400" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 mt-8">
              <button
                onClick={handleSaveAsDraft}
                disabled={isSaving}
                className="px-6 py-2 border border-[#0A1857] text-[#0A1857] rounded-full text-sm font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                {isSaving ? "Saving..." : "Save as Draft"}
              </button>
              <button
                onClick={handlePublishArticle}
                disabled={isSaving}
                className="bg-[#0A1857] text-white px-6 py-2 rounded-full text-sm font-medium hover:bg-[#0A1857]/90 transition-colors disabled:opacity-50"
              >
                {isSaving ? "Publishing..." : "Publish Article"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CycleWellness;
