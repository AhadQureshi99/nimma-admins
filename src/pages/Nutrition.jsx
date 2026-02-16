import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { FiEdit2, FiCamera, FiChevronRight, FiChevronUp, FiChevronDown, FiTrash2, FiPlus } from "react-icons/fi";
import { IoArrowBack } from "react-icons/io5";
import { cycle1, cycle2 } from "../assets";
import { nutritionService } from "../services";

function Nutrition() {
  const [currentView, setCurrentView] = useState("main");
  const [selectedPhase, setSelectedPhase] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [phases, setPhases] = useState([]);
  const [regions, setRegions] = useState([]);
  const [foodGroups, setFoodGroups] = useState([]);
  const [keyFoods, setKeyFoods] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editPhaseModal, setEditPhaseModal] = useState(null);

  // Edit Details states
  const [editRegionName, setEditRegionName] = useState("");
  const [editPhaseDescription, setEditPhaseDescription] = useState("");
  const [editFoodHelps, setEditFoodHelps] = useState("");
  const [editFoods, setEditFoods] = useState([]);
  const [editKeyFoods, setEditKeyFoods] = useState([]);

  // Region management states
  const [showRegionModal, setShowRegionModal] = useState(false);
  const [editingRegion, setEditingRegion] = useState(null);
  const [regionFormName, setRegionFormName] = useState("");
  const [regionImageFile, setRegionImageFile] = useState(null);
  const [regionImagePreview, setRegionImagePreview] = useState("");
  const [savingRegion, setSavingRegion] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [phasesData, regionsData, settingsData] = await Promise.all([
        nutritionService.getPhases(),
        nutritionService.getRegions(),
        nutritionService.getSettings(),
      ]);

      console.log("Loaded phases:", phasesData);
      console.log("Loaded regions:", regionsData);

      if (phasesData) {
        const phases = phasesData.map((p) => ({
          id: p.id,
          name: p.name,
          image: p.image || p.image_url || cycle1,
          description: p.description || "",
        }));
        setPhases(phases);
      }

      if (regionsData) {
        console.log("Setting regions:", regionsData);
        const mappedRegions = regionsData.map((r) => ({
          id: r.id,
          name: r.name,
          image: r.image || r.image_url || cycle2,
          sort_order: r.sort_order || 0,
        }));
        setRegions(mappedRegions);
        // Only set selectedRegion if not already set
        if (!selectedRegion && mappedRegions.length > 0) {
          setSelectedRegion(mappedRegions[0]);
        }
      } else {
        console.warn("No regions data returned");
      }

      if (settingsData) {
        setTitle(settingsData.page_title || settingsData.title || "");
        setDescription(
          settingsData.page_description ||
            settingsData.description ||
            "",
        );
      }
    } catch (err) {
      console.error("Error loading nutrition data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadPhaseDetails = async (phase, region) => {
    try {
      console.log("Loading phase details for:", { phaseId: phase.id, regionId: region?.id });
      
      const [foodGroupsData, keyFoodsData] = await Promise.all([
        nutritionService.getFoodGroups(phase.id, region?.id),
        nutritionService.getKeyFoods(phase.id, region?.id),
      ]);

      console.log("Food groups data:", foodGroupsData);
      console.log("Key foods data:", keyFoodsData);

      if (foodGroupsData) {
        setFoodGroups(
          foodGroupsData.map((f) => ({
            icon: f.icon || "🍽️",
            title: f.title,
            description: f.description,
          })),
        );
        setEditFoods(
          foodGroupsData.map((f) => ({
            id: f.id,
            icon: f.icon || "🍽️",
            title: f.title,
            description: f.description,
          })),
        );
      } else {
        setFoodGroups([]);
        setEditFoods([]);
      }

      if (keyFoodsData && keyFoodsData.length > 0) {
        setKeyFoods(
          keyFoodsData.map((k) => ({
            title: k.title,
            items: k.items,
          })),
        );
        setEditKeyFoods(
          keyFoodsData.map((k) => ({
            id: k.id,
            title: k.title,
            description: k.items,
          })),
        );
      } else {
        setKeyFoods([]);
        setEditKeyFoods([]);
      }
    } catch (err) {
      console.error("Error loading phase details:", err);
    }
  };

  const handleViewDetail = async (phase) => {
    setSelectedPhase(phase);
    await loadPhaseDetails(phase, selectedRegion);
    setCurrentView("detail");
  };

  const handleAddMeal = (phase) => {
    setSelectedPhase(phase);
    // Always set selectedRegion to first region if not set
    if (!selectedRegion && regions && regions.length > 0) {
      setSelectedRegion(regions[0]);
    }
    setEditRegionName((selectedRegion || (regions && regions[0]) || {}).name || "");
    setEditPhaseDescription(phase.description || "");
    setEditFoodHelps("");
    setEditFoods([{ icon: "🍽️", title: "", description: "" }]);
    setEditKeyFoods([{ title: "", description: "" }]);
    setCurrentView("addMeal");
  };

  const handleEditDetails = () => {
    setEditRegionName(selectedRegion?.name || "");
    setEditPhaseDescription(selectedPhase?.description || "");
    setEditFoodHelps("");
    setCurrentView("edit");
  };

  // Region management handlers
  const openAddRegionModal = () => {
    setEditingRegion(null);
    setRegionFormName("");
    setRegionImageFile(null);
    setRegionImagePreview("");
    setShowRegionModal(true);
  };

  const openEditRegionModal = (region) => {
    setEditingRegion(region);
    setRegionFormName(region.name);
    setRegionImageFile(null);
    setRegionImagePreview(region.image || "");
    setShowRegionModal(true);
  };

  const handleSaveRegion = async () => {
    if (!regionFormName.trim()) {
      toast.error("Please enter a region name");
      return;
    }
    setSavingRegion(true);
    try {
      // Upload image if a file was selected
      let imageUrl = null;
      if (regionImageFile) {
        imageUrl = await nutritionService.uploadRegionImage(regionImageFile);
      }

      if (editingRegion) {
        const updates = { name: regionFormName };
        if (imageUrl) updates.image = imageUrl;
        await nutritionService.updateRegion(editingRegion.id, updates);
        setRegions(regions.map(r => r.id === editingRegion.id ? { ...r, name: regionFormName, ...(imageUrl ? { image: imageUrl } : {}) } : r));
        toast.success("Region updated");
      } else {
        const newRegion = await nutritionService.createRegion({
          name: regionFormName,
          image: imageUrl || null,
          sort_order: regions.length + 1,
        });
        setRegions([...regions, { id: newRegion.id, name: newRegion.name, image: newRegion.image || cycle2 }]);
        toast.success("Region added");
      }
      setShowRegionModal(false);
    } catch (err) {
      console.error("Error saving region:", err);
      toast.error(err.message || "Failed to save region");
    } finally {
      setSavingRegion(false);
    }
  };

  const handleDeleteRegion = async (region) => {
    if (!window.confirm(`Delete "${region.name}"? This will also remove all associated food data for this region.`)) return;
    try {
      await nutritionService.deleteRegion(region.id);
      const updated = regions.filter(r => r.id !== region.id);
      setRegions(updated);
      if (selectedRegion?.id === region.id) {
        setSelectedRegion(updated[0] || null);
      }
      toast.success("Region deleted");
    } catch (err) {
      console.error("Error deleting region:", err);
      toast.error(err.message || "Failed to delete region");
    }
  };

  // Region reorder handler
  const handleMoveRegion = async (index, direction) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= regions.length) return;

    const updated = [...regions];
    const [moved] = updated.splice(index, 1);
    updated.splice(newIndex, 0, moved);

    // Update sort_order for all affected regions
    const withSortOrder = updated.map((r, i) => ({ ...r, sort_order: i + 1 }));
    setRegions(withSortOrder);

    // Persist to database
    try {
      await Promise.all(
        withSortOrder.map((r, i) =>
          nutritionService.updateRegion(r.id, { sort_order: i + 1 })
        )
      );
    } catch (err) {
      console.error("Error reordering regions:", err);
      toast.error("Failed to save region order");
    }
  };

  // Region image file handler
  const handleRegionImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setRegionImageFile(file);
      setRegionImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSaveSettings = async () => {
    setIsSaving(true);
    try {
      await nutritionService.updateSettings({
        page_title: title,
        page_description: description,
      });
      toast.success("Settings saved!");
    } catch (err) {
      console.error("Error saving settings:", err);
      toast.error("Error saving settings");
    } finally {
      setIsSaving(false);
    }
  };

  // Edit Phase Modal
  const EditPhaseModal = ({ phase, onClose, onSave }) => {
    const [phaseName, setPhaseName] = useState(phase?.name || "");
    const [phaseDesc, setPhaseDesc] = useState(phase?.description || "");
    const [image, setImage] = useState(phase?.image || null);

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl p-6 w-full max-w-sm mx-4">
          <h2 className="text-lg font-semibold text-[#0A1857] text-center mb-4">
            Edit Phase Detail
          </h2>

          {/* Image Upload */}
          <div className="border-2 border-dashed border-[#0A1857] rounded-xl p-3 mb-4 relative">
            <input
              type="file"
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) setImage(URL.createObjectURL(file));
              }}
              className="absolute inset-0 opacity-0 cursor-pointer"
              accept="image/*"
            />
            {image ? (
              <img
                src={image}
                alt="Phase"
                className="w-full h-32 object-cover rounded-lg"
              />
            ) : (
              <div className="h-32 flex items-center justify-center">
                <FiCamera className="text-3xl text-gray-400" />
              </div>
            )}
            <div className="absolute bottom-1 right-1 bg-[#0A1857] p-1.5 rounded-full">
              <FiCamera className="text-white text-xs" />
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-[#0A1857] mb-1">
                Phase Name
              </label>
              <input
                type="text"
                value={phaseName}
                onChange={(e) => setPhaseName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#0A1857] mb-1">
                Description
              </label>
              <textarea
                value={phaseDesc}
                onChange={(e) => setPhaseDesc(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none resize-none"
              />
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            <button
              onClick={onClose}
              className="flex-1 bg-gray-100 text-[#0A1857] py-2 rounded-full text-sm font-medium"
            >
              Cancel
            </button>
            <button
              onClick={() =>
                onSave({
                  ...phase,
                  name: phaseName,
                  description: phaseDesc,
                  image,
                })
              }
              className="flex-1 bg-[#0A1857] text-white py-2 rounded-full text-sm font-medium"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Main Nutrition Page
  const MainPage = () => (
    <div className="w-full">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-medium text-[#0A1857] font-[Inter]">
          Nutrition
        </h1>
        <div className="flex gap-3">
          <button
            onClick={openAddRegionModal}
            className="border border-[#0A1857] text-[#0A1857] px-4 py-2 rounded-full text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            + Add Region
          </button>
          <button
            onClick={handleSaveSettings}
            disabled={isSaving}
            className="border border-[#0A1857] text-[#0A1857] px-4 py-2 rounded-full text-sm font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
          <button
            onClick={() => setCurrentView("addPhase")}
            className="bg-[#0A1857] text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-[#0A1857]/90 transition-colors"
          >
            + Add Phase
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0A1857]"></div>
        </div>
      ) : (
        <>
          {/* Title & Description */}
          <div className="bg-white rounded-[20px] p-6 mb-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#0A1857] mb-2">
                  Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter title"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A1857]/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0A1857] mb-2">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Enter description"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A1857]/20 resize-none"
                />
              </div>
            </div>
          </div>

          {/* Phases */}
          {phases.length === 0 ? (
            <div className="bg-white rounded-[20px] p-8 text-center text-gray-400 mb-6">
              No phases found. Add nutrition phases in your database.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {phases.map((phase) => (
                <div
                  key={phase.id}
                  className="bg-white rounded-[20px] overflow-hidden shadow-sm"
                >
                  <div className="relative p-4">
                    <div className="w-24 h-24 mx-auto rounded-full overflow-hidden border-4 border-gray-100">
                      <img
                        src={phase.image}
                        alt={phase.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="absolute top-4 right-4 flex gap-1">
                      <button
                        onClick={() => setEditPhaseModal(phase)}
                        className="bg-[#0A1857] p-1.5 rounded-full"
                        title="Edit phase"
                      >
                        <FiEdit2 className="text-white text-xs" />
                      </button>
                      <button
                        onClick={async () => {
                          if (window.confirm(`Delete "${phase.name}"? This will also delete all associated meals.`)) {
                            try {
                              await nutritionService.deletePhase(phase.id);
                              setPhases(phases.filter(p => p.id !== phase.id));
                              toast.success("Phase deleted");
                            } catch (err) {
                              toast.error(err.message || "Error deleting phase");
                            }
                          }
                        }}
                        className="bg-red-500 p-1.5 rounded-full hover:bg-red-600"
                        title="Delete phase"
                      >
                        <FiTrash2 className="text-white text-xs" />
                      </button>
                    </div>
                  </div>
                  <div className="p-4 text-center">
                    <h3 className="text-[#0A1857] font-semibold mb-2">
                      {phase.name}
                    </h3>
                    <p className="text-gray-500 text-xs mb-4 line-clamp-3">
                      {phase.description}
                    </p>
                    <button
                      onClick={() => handleViewDetail(phase)}
                      className="w-full bg-[#0A1857] text-white py-2 rounded-full text-sm font-medium hover:bg-[#0A1857]/90 transition-colors mb-2"
                    >
                      View Detail
                    </button>
                    <button
                      onClick={() => handleAddMeal(phase)}
                      className="w-full border border-[#0A1857] text-[#0A1857] py-2 rounded-full text-sm font-medium hover:bg-gray-50 transition-colors"
                    >
                      + Add Meal
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Edit Phase Modal */}
          {editPhaseModal && (
            <EditPhaseModal
              phase={editPhaseModal}
              onClose={() => setEditPhaseModal(null)}
              onSave={(updated) => {
                setPhases(
                  phases.map((p) => (p.id === updated.id ? updated : p)),
                );
                setEditPhaseModal(null);
              }}
            />
          )}
        </>
      )}
    </div>
  );

  // Nutrition Details Page
  const DetailPage = () => (
    <div className="w-full">
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => setCurrentView("main")}
          className="p-2 rounded-lg hover:bg-gray-100"
        >
          <IoArrowBack className="text-xl text-[#0A1857]" />
        </button>
        <h1 className="text-xl font-medium text-[#0A1857] font-[Inter]">
          Nutrition Details
        </h1>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left - Region Selection */}
        <div className="lg:w-64 space-y-2">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-[#0A1857]">
              Select your Region to view Food options
            </p>
            <button
              onClick={openAddRegionModal}
              className="p-1.5 bg-[#0A1857] rounded-full hover:bg-[#0A1857]/90 transition-colors"
              title="Add region"
            >
              <FiPlus className="text-white text-sm" />
            </button>
          </div>
          {regions.map((region, regionIndex) => (
            <div
              key={region.id}
              className={`group w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                selectedRegion?.id === region.id
                  ? "bg-[#0A1857] text-white"
                  : "bg-white text-[#0A1857] hover:bg-gray-50"
              }`}
            >
              <button
                onClick={() => {
                  setSelectedRegion(region);
                  loadPhaseDetails(selectedPhase, region);
                }}
                className="flex items-center gap-3 flex-1 text-left"
              >
                <img
                  src={region.image}
                  alt={region.name}
                  className="w-8 h-8 rounded-full object-cover"
                />
                <span className="text-sm font-medium">{region.name}</span>
              </button>
              <div className="flex items-center gap-0.5">
                {/* Move up */}
                <button
                  onClick={(e) => { e.stopPropagation(); handleMoveRegion(regionIndex, -1); }}
                  disabled={regionIndex === 0}
                  className={`p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity ${
                    regionIndex === 0 ? "opacity-30 cursor-default" : ""
                  } ${
                    selectedRegion?.id === region.id ? "hover:bg-white/20" : "hover:bg-gray-200"
                  }`}
                  title="Move up"
                >
                  <FiChevronUp className="text-xs" />
                </button>
                {/* Move down */}
                <button
                  onClick={(e) => { e.stopPropagation(); handleMoveRegion(regionIndex, 1); }}
                  disabled={regionIndex === regions.length - 1}
                  className={`p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity ${
                    regionIndex === regions.length - 1 ? "opacity-30 cursor-default" : ""
                  } ${
                    selectedRegion?.id === region.id ? "hover:bg-white/20" : "hover:bg-gray-200"
                  }`}
                  title="Move down"
                >
                  <FiChevronDown className="text-xs" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); openEditRegionModal(region); }}
                  className={`p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity ${
                    selectedRegion?.id === region.id ? "hover:bg-white/20" : "hover:bg-gray-200"
                  }`}
                  title="Edit region"
                >
                  <FiEdit2 className="text-xs" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDeleteRegion(region); }}
                  className={`p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity ${
                    selectedRegion?.id === region.id ? "hover:bg-white/20 text-red-300" : "hover:bg-red-50 text-red-500"
                  }`}
                  title="Delete region"
                >
                  <FiTrash2 className="text-xs" />
                </button>
                <FiChevronRight />
              </div>
            </div>
          ))}
        </div>

        {/* Right - Phase Details */}
        <div className="flex-1 bg-white rounded-[20px] p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-xs text-gray-500">REGION</p>
              <p className="text-lg font-semibold text-[#0A1857]">
                {selectedRegion?.name}
              </p>
              <p className="text-xs text-gray-500 mt-1">PHASE NAME</p>
              <p className="text-lg font-semibold text-[#0A1857]">
                {selectedPhase?.name}
              </p>
            </div>
            <button
              onClick={handleEditDetails}
              className="bg-[#0A1857] text-white px-4 py-2 rounded-full text-sm font-medium"
            >
              Edit
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-[#0A1857] mb-2">
                What happens during the {selectedPhase?.name} Phase:
              </h3>
              <p className="text-sm text-gray-600">
                {selectedPhase?.description || "No description available for this phase."}
              </p>
            </div>

            {/* Food Groups */}
            <div className="space-y-3">
              {foodGroups.length === 0 ? (
                <p className="text-sm text-gray-400 italic">No food groups added yet.</p>
              ) : (
                foodGroups.map((food, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <span className="text-xl">{food.icon}</span>
                    <div>
                      <p className="font-medium text-[#0A1857] text-sm">
                        {food.title}
                      </p>
                      <p className="text-xs text-gray-600">{food.description}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Key Food Groups */}
            <div className="mt-6">
              <h3 className="font-semibold text-[#0A1857] mb-3">
                Key Food Groups for This Phase
              </h3>
              {keyFoods.length === 0 ? (
                <p className="text-sm text-gray-400">
                  No key foods defined for this phase/region yet.
                </p>
              ) : (
                <ul className="space-y-2">
                  {keyFoods.map((item, idx) => (
                    <li key={idx} className="text-sm">
                      <span className="font-medium text-[#0A1857]">
                        • {item.title}
                      </span>
                      <p className="text-gray-600 ml-3">{item.items}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Edit Details Page - Save handler
  const handleSaveEdit = async () => {
    setIsSaving(true);
    try {
      // Update phase description if changed
      if (editPhaseDescription && editPhaseDescription !== selectedPhase?.description) {
        await nutritionService.updatePhase(selectedPhase.id, {
          description: editPhaseDescription,
        });
        const updatedPhase = { ...selectedPhase, description: editPhaseDescription };
        setSelectedPhase(updatedPhase);
        setPhases(prev => prev.map(p => p.id === selectedPhase.id ? updatedPhase : p));
      }

      // Save/update food groups
      for (const food of editFoods) {
        if (food.title.trim()) {
          if (food.id) {
            await nutritionService.updateFoodGroup(food.id, {
              icon: food.icon,
              title: food.title,
              description: food.description,
            });
          } else {
            await nutritionService.createFoodGroup({
              phase_id: selectedPhase.id,
              region_id: selectedRegion?.id,
              icon: food.icon,
              title: food.title,
              description: food.description,
            });
          }
        }
      }

      // Save/update key foods
      const foodGroupsForPhase = await nutritionService.getFoodGroups(selectedPhase.id, selectedRegion?.id);
      const firstFgId = foodGroupsForPhase?.[0]?.id;

      if (firstFgId) {
        for (const keyFood of editKeyFoods) {
          if (keyFood.title.trim()) {
            if (keyFood.id) {
              await nutritionService.updateKeyFood(keyFood.id, {
                title: keyFood.title,
                items: keyFood.description,
              });
            } else {
              await nutritionService.createKeyFood({
                food_group_id: firstFgId,
                title: keyFood.title,
                items: keyFood.description,
              });
            }
          }
        }
      }

      toast.success("Changes saved successfully");
      await loadPhaseDetails(selectedPhase, selectedRegion);
      setCurrentView("detail");
    } catch (err) {
      console.error("Error saving edits:", err);
      toast.error("Error saving changes");
    } finally {
      setIsSaving(false);
    }
  };

  const EditPage = () => (
    <div className="w-full">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentView("detail")}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <IoArrowBack className="text-xl text-[#0A1857]" />
          </button>
          <h1 className="text-xl font-medium text-[#0A1857] font-[Inter]">
            Edit Details:
          </h1>
        </div>
        <button
          onClick={handleSaveEdit}
          disabled={isSaving}
          className="bg-[#0A1857] text-white px-6 py-2 rounded-full text-sm font-medium disabled:opacity-50"
        >
          {isSaving ? "Saving..." : "Save"}
        </button>
      </div>

      <div className="bg-white rounded-[20px] p-6 mb-6">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#0A1857] mb-2">
                Add Region
              </label>
              <input
                type="text"
                value={editRegionName}
                onChange={(e) => setEditRegionName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0A1857] mb-2 flex items-center gap-2">
                What happens during the {selectedPhase?.name} Phase:{" "}
                <FiEdit2 className="text-blue-500" />
              </label>
              <textarea
                value={editPhaseDescription}
                onChange={(e) => setEditPhaseDescription(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0A1857] mb-2 flex items-center gap-2">
                How food helps: <FiEdit2 className="text-blue-500" />
              </label>
              <textarea
                value={editFoodHelps}
                onChange={(e) => setEditFoodHelps(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none resize-none"
              />
            </div>

            {/* Food Items */}
            {editFoods.map((food, idx) => (
              <div
                key={idx}
                className="flex items-start gap-4 p-4 border border-gray-100 rounded-lg"
              >
                <div className="flex flex-col items-center">
                  <span className="text-xs text-gray-500 mb-1">Icon</span>
                  <div className="w-10 h-10 bg-[#0A1857] rounded-full flex items-center justify-center text-white">
                    {food.icon}
                  </div>
                </div>
                <div className="flex-1 grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">
                      Food Title
                    </label>
                    <input
                      type="text"
                      value={food.title}
                      onChange={(e) => {
                        const updated = [...editFoods];
                        updated[idx].title = e.target.value;
                        setEditFoods(updated);
                      }}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">
                      Description
                    </label>
                    <input
                      type="text"
                      value={food.description}
                      onChange={(e) => {
                        const updated = [...editFoods];
                        updated[idx].description = e.target.value;
                        setEditFoods(updated);
                      }}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}

            <div className="flex justify-end">
              <button
                onClick={() =>
                  setEditFoods([
                    ...editFoods,
                    { icon: "🍽️", title: "", description: "" },
                  ])
                }
                className="bg-[#0A1857] text-white px-4 py-2 rounded-full text-sm font-medium"
              >
                + Add More
              </button>
            </div>
          </div>

          {/* Image Upload */}
          <div className="lg:w-48">
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 h-40 flex items-center justify-center cursor-pointer">
              <div className="text-center">
                <FiCamera className="text-3xl text-gray-400 mx-auto mb-2" />
                <p className="text-xs text-gray-500">Upload Image</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Key Food Groups */}
      <div className="bg-white rounded-[20px] p-6">
        <h3 className="font-semibold text-[#0A1857] mb-4 flex items-center gap-2">
          Key Food Groups for This Phase <FiEdit2 className="text-blue-500" />
        </h3>

        {editKeyFoods.map((item, idx) => (
          <div key={idx} className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Food Title
              </label>
              <input
                type="text"
                value={item.title}
                onChange={(e) => {
                  const updated = [...editKeyFoods];
                  updated[idx].title = e.target.value;
                  setEditKeyFoods(updated);
                }}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Description
              </label>
              <input
                type="text"
                value={item.description}
                onChange={(e) => {
                  const updated = [...editKeyFoods];
                  updated[idx].description = e.target.value;
                  setEditKeyFoods(updated);
                }}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"
              />
            </div>
          </div>
        ))}

        <div className="flex justify-end">
          <button
            onClick={() =>
              setEditKeyFoods([...editKeyFoods, { title: "", description: "" }])
            }
            className="bg-[#0A1857] text-white px-4 py-2 rounded-full text-sm font-medium"
          >
            + Add More
          </button>
        </div>
      </div>
    </div>
  );

  // Add Meal Page
  const AddMealPage = () => {
    const [saving, setSaving] = useState(false);
    const [mealImage, setMealImage] = useState(null);
    const [localEditFoods, setLocalEditFoods] = useState([
      {
        id: Date.now() + Math.random(),
        icon: "🍽️",
        title: "",
        description: "",
      },
    ]);
    const [localEditKeyFoods, setLocalEditKeyFoods] = useState([
      { id: Date.now() + Math.random(), title: "", description: "" },
    ]);
    const [localEditPhaseDescription, setLocalEditPhaseDescription] = useState(
      selectedPhase?.description || "",
    );
    const [localSelectedRegion, setLocalSelectedRegion] = useState(
      selectedRegion || (regions && regions.length > 0 ? regions[0] : null),
    );
    const [mealImageFile, setMealImageFile] = useState(null);

    console.log("AddMealPage - regions:", regions);
    console.log("AddMealPage - localSelectedRegion:", localSelectedRegion);

    // Save handler
    const handleSaveMeal = async () => {
      if (!selectedPhase || !localSelectedRegion) {
        toast.error("Phase or region not selected");
        return;
      }
      setSaving(true);
      try {
        let mealImageUrl = null;

        // Upload image if selected
        if (mealImageFile) {
          console.log("Uploading image file:", mealImageFile);
          mealImageUrl = await nutritionService.uploadMealImage(mealImageFile);
          console.log("Image URL after upload:", mealImageUrl);
        } else {
          console.log("No image file selected");
        }

        // Save Food Groups and Key Foods
        console.log("Saving with phase_id:", selectedPhase.id, "region_id:", localSelectedRegion.id);
        console.log("Food groups to save:", localEditFoods);
        console.log("Key foods to save:", localEditKeyFoods);
        
        // First, save all food groups and collect the first one's ID for key foods
        let firstFoodGroupId = null;
        
        for (let idx = 0; idx < localEditFoods.length; idx++) {
          const food = localEditFoods[idx];
          if (food.title.trim()) {
            // Create food group
            const foodGroupData = {
              phase_id: selectedPhase.id,
              region_id: localSelectedRegion.id,
              icon: food.icon,
              title: food.title,
              description: food.description,
            };
            
            const foodGroup = await nutritionService.createFoodGroup(foodGroupData);
            console.log("Created food group:", foodGroup);
            
            // Store first food group ID for key foods
            if (!firstFoodGroupId) {
              firstFoodGroupId = foodGroup.id;
            }
          }
        }
        
        // Now save all key foods linked to the first food group
        if (firstFoodGroupId) {
          for (const keyFood of localEditKeyFoods) {
            if (keyFood.title.trim()) {
              const createdKeyFood = await nutritionService.createKeyFood({
                food_group_id: firstFoodGroupId,
                title: keyFood.title,
                items: keyFood.description, // Store description as items
              });
              console.log("Created key food:", createdKeyFood);
            }
          }
        }

        // Update phase description if changed
        if (
          localEditPhaseDescription &&
          localEditPhaseDescription !== selectedPhase.description
        ) {
          await nutritionService.updatePhase(selectedPhase.id, {
            description: localEditPhaseDescription,
          });
          // Update local state to reflect the new description
          const updatedPhase = { ...selectedPhase, description: localEditPhaseDescription };
          setSelectedPhase(updatedPhase);
          setPhases(prev => prev.map(p => p.id === selectedPhase.id ? updatedPhase : p));
        }

        toast.success("Meal saved successfully");
        // Update the selected region to match what was saved
        setSelectedRegion(localSelectedRegion);
        // Load the saved food groups / key foods for detail view
        await loadPhaseDetails(selectedPhase, localSelectedRegion);
        setCurrentView("detail");
      } catch (err) {
        toast.error("Error saving meal");
        console.error("Error saving meal:", err);
      } finally {
        setSaving(false);
      }
    };
    return (
      <div className="w-full">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCurrentView("main")}
              className="p-2 rounded-lg hover:bg-gray-100"
            >
              <IoArrowBack className="text-xl text-[#0A1857]" />
            </button>
            <h1 className="text-xl font-medium text-[#0A1857] font-[Inter]">
              Add Meal - {selectedPhase?.name}
            </h1>
          </div>
          <button
            onClick={handleSaveMeal}
            disabled={saving}
            className="bg-[#0A1857] text-white px-6 py-2 rounded-full text-sm font-medium disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>

        <div className="bg-white rounded-[20px] p-6 mb-6">
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#0A1857] mb-2">
                  Select Region
                </label>
                <select
                  value={localSelectedRegion ? localSelectedRegion.id : ""}
                  onChange={(e) => {
                    const region = regions.find((r) => r.id === e.target.value);
                    setLocalSelectedRegion(region);
                  }}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none"
                >
                  <option value="" disabled>
                    Select a region
                  </option>
                  {regions.map((region) => (
                    <option key={region.id} value={region.id}>
                      {region.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0A1857] mb-2 flex items-center gap-2">
                  What happens during the {selectedPhase?.name} Phase:{" "}
                  <FiEdit2 className="text-blue-500" />
                </label>
                <textarea
                  value={localEditPhaseDescription}
                  onChange={(e) => setLocalEditPhaseDescription(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none resize-none"
                />
              </div>

              {/* Food Items */}
              {localEditFoods.map((food, idx) => (
                <div
                  key={food.id}
                  className="flex items-start gap-4 p-4 border border-gray-100 rounded-lg"
                >
                  <div className="flex flex-col items-center">
                    <span className="text-xs text-gray-500 mb-1">Icon</span>
                    <div className="w-10 h-10 bg-[#0A1857] rounded-full flex items-center justify-center text-white relative">
                      {food.icon}
                      <div className="absolute -bottom-1 -right-1 bg-blue-500 w-4 h-4 rounded-full flex items-center justify-center">
                        <FiEdit2 className="text-white text-[8px]" />
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">
                        Food Title
                      </label>
                      <input
                        type="text"
                        value={food.title}
                        onChange={(e) => {
                          setLocalEditFoods(
                            localEditFoods.map((f, i) =>
                              i === idx ? { ...f, title: e.target.value } : f,
                            ),
                          );
                        }}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">
                        Description
                      </label>
                      <input
                        type="text"
                        value={food.description}
                        onChange={(e) => {
                          setLocalEditFoods(
                            localEditFoods.map((f, i) =>
                              i === idx
                                ? { ...f, description: e.target.value }
                                : f,
                            ),
                          );
                        }}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}

              <div className="flex justify-end">
                <button
                  onClick={() =>
                    setLocalEditFoods([
                      ...localEditFoods,
                      {
                        id: Date.now() + Math.random(),
                        icon: "🍽️",
                        title: "",
                        description: "",
                      },
                    ])
                  }
                  className="bg-[#0A1857] text-white px-4 py-2 rounded-full text-sm font-medium"
                >
                  + Add More
                </button>
              </div>
            </div>

            {/* Image Upload */}
            <div className="lg:w-48">
              <div className="relative border-2 border-dashed border-gray-300 rounded-xl overflow-hidden h-40 cursor-pointer hover:border-[#0A1857] transition-colors">
                <input
                  type="file"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      setMealImageFile(file);
                      setMealImage(URL.createObjectURL(file));
                    }
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer z-10"
                  accept="image/*"
                />
                {mealImage ? (
                  <img
                    src={mealImage}
                    alt="Meal"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <FiCamera className="text-3xl text-gray-400" />
                  </div>
                )}
                <div className="absolute bottom-2 right-2 bg-[#0A1857] p-1.5 rounded-full">
                  <FiCamera className="text-white text-xs" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Key Food Groups */}
        <div className="bg-white rounded-[20px] p-6">
          <h3 className="font-semibold text-[#0A1857] mb-4 flex items-center gap-2">
            Key Food Groups for This Phase <FiEdit2 className="text-blue-500" />
          </h3>

          {localEditKeyFoods.map((item, idx) => (
            <div
              key={item.id}
              className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4"
            >
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Food Title
                </label>
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => {
                    setLocalEditKeyFoods(
                      localEditKeyFoods.map((f, i) =>
                        i === idx ? { ...f, title: e.target.value } : f,
                      ),
                    );
                  }}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => {
                    setLocalEditKeyFoods(
                      localEditKeyFoods.map((f, i) =>
                        i === idx ? { ...f, description: e.target.value } : f,
                      ),
                    );
                  }}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"
                />
              </div>
            </div>
          ))}

          <div className="flex justify-end">
            <button
              onClick={() =>
                setLocalEditKeyFoods([
                  ...localEditKeyFoods,
                  {
                    id: Date.now() + Math.random(),
                    title: "",
                    description: "",
                  },
                ])
              }
              className="bg-[#0A1857] text-white px-4 py-2 rounded-full text-sm font-medium"
            >
              + Add More
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Add Phase Page
  const AddPhasePage = () => {
    const [phaseName, setPhaseName] = useState("");
    const [phaseDescription, setPhaseDescription] = useState("");
    const [phaseImage, setPhaseImage] = useState(null);
    const [imageFile, setImageFile] = useState(null);
    const [savingPhase, setSavingPhase] = useState(false);

    const handleImageChange = (e) => {
      const file = e.target.files[0];
      if (file) {
        setImageFile(file);
        setPhaseImage(URL.createObjectURL(file));
      }
    };

    const handleSavePhase = async () => {
      if (!phaseName.trim()) {
        toast.error("Please enter a phase name");
        return;
      }

      try {
        setSavingPhase(true);
        await nutritionService.createPhase(
          {
            name: phaseName,
            description: phaseDescription,
          },
          imageFile,
        );

        await loadData();
        toast.success("Phase created successfully!");
        setCurrentView("main");
      } catch (error) {
        console.error("Error creating phase:", error);
        toast.error("Error creating phase. Please try again.");
      } finally {
        setSavingPhase(false);
      }
    };

    return (
      <div className="w-full">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => setCurrentView("main")}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <IoArrowBack className="text-xl text-[#0A1857]" />
          </button>
          <h1 className="text-xl font-medium text-[#0A1857] font-[Inter]">
            Add New Phase
          </h1>
        </div>

        <div className="bg-white rounded-[20px] p-6">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Left Side - Form Fields */}
            <div className="flex-1 space-y-5">
              {/* Phase Image */}
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full bg-gray-200 overflow-hidden border-2 border-dashed border-gray-300">
                    {phaseImage ? (
                      <img
                        src={phaseImage}
                        alt="Phase"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <FiCamera className="text-gray-400 text-xl" />
                      </div>
                    )}
                  </div>
                  <input
                    type="file"
                    onChange={handleImageChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    accept="image/*"
                  />
                </div>
                <span className="text-sm text-blue-500 underline cursor-pointer">
                  Upload Image
                </span>
              </div>

              {/* Phase Name */}
              <div>
                <label className="block text-sm font-medium text-[#0A1857] mb-2">
                  Phase Name
                </label>
                <input
                  type="text"
                  value={phaseName}
                  onChange={(e) => setPhaseName(e.target.value)}
                  placeholder="e.g., Menstrual Phase"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A1857]/20"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-[#0A1857] mb-2">
                  Description
                </label>
                <textarea
                  value={phaseDescription}
                  onChange={(e) => setPhaseDescription(e.target.value)}
                  placeholder="Describe this phase and its nutritional focus..."
                  rows={5}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A1857]/20 resize-none"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 mt-8">
            <button
              onClick={() => setCurrentView("main")}
              className="px-6 py-2 border border-[#0A1857] text-[#0A1857] rounded-full text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSavePhase}
              disabled={savingPhase}
              className="bg-[#0A1857] text-white px-6 py-2 rounded-full text-sm font-medium hover:bg-[#0A1857]/90 transition-colors disabled:opacity-50"
            >
              {savingPhase ? "Saving..." : "Save Phase"}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="pr-4 min-h-screen p-4">
      {currentView === "main" && MainPage()}
      {currentView === "detail" && DetailPage()}
      {currentView === "edit" && EditPage()}
      {currentView === "addMeal" && <AddMealPage />}
      {currentView === "addPhase" && <AddPhasePage />}
      {/* Region Modal - inline to prevent focus loss */}
      {showRegionModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm mx-4">
            <h2 className="text-lg font-semibold text-[#0A1857] text-center mb-4">
              {editingRegion ? "Edit Region" : "Add New Region"}
            </h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#0A1857] mb-1">Region Name</label>
                <input
                  type="text"
                  value={regionFormName}
                  onChange={(e) => setRegionFormName(e.target.value)}
                  placeholder="e.g., Central Africa"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A1857]/20"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0A1857] mb-1">Region Image</label>
                <div className="relative border-2 border-dashed border-gray-300 rounded-xl overflow-hidden h-32 cursor-pointer hover:border-[#0A1857] transition-colors">
                  <input
                    type="file"
                    onChange={handleRegionImageChange}
                    className="absolute inset-0 opacity-0 cursor-pointer z-10"
                    accept="image/*"
                  />
                  {regionImagePreview ? (
                    <img
                      src={regionImagePreview}
                      alt="Region"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center">
                      <FiCamera className="text-2xl text-gray-400 mb-1" />
                      <p className="text-xs text-gray-500">Click to upload image</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => setShowRegionModal(false)}
                className="flex-1 bg-gray-100 text-[#0A1857] py-2 rounded-full text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveRegion}
                disabled={savingRegion}
                className="flex-1 bg-[#0A1857] text-white py-2 rounded-full text-sm font-medium disabled:opacity-50"
              >
                {savingRegion ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Nutrition;
