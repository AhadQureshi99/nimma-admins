import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { FiTrash2, FiEdit2, FiCamera, FiClock, FiUpload } from "react-icons/fi";
import { BsPlay } from "react-icons/bs";
import { IoArrowBack } from "react-icons/io5";
import {
  getCyclePhases,
  updateCyclePhase,
  getExerciseTypes,
  getExercisesByPhase,
  createExercise,
  updateExercise,
  deleteExercise,
  addExerciseToPhase,
  removeExerciseFromPhase,
  getFitnessSettings,
  updateFitnessSetting,
} from "../services/fitnessService";
import { uploadFile } from "../lib/supabase";

function Fitness() {
  const [currentView, setCurrentView] = useState("main");
  const [selectedPhase, setSelectedPhase] = useState(null);
  const [phases, setPhases] = useState([]);
  const [exerciseTypes, setExerciseTypes] = useState([]);
  const [exercises, setExercises] = useState({});
  const [exerciseText, setExerciseText] = useState("");
  const [disclaimer, setDisclaimer] = useState("");
  const [editPhaseModal, setEditPhaseModal] = useState(null);
  const [activeTab, setActiveTab] = useState("All");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingExercise, setEditingExercise] = useState(null);

  // Detail page state (moved from nested component)
  const [focusDescription, setFocusDescription] = useState("");
  const [savingFocus, setSavingFocus] = useState(false);

  // Load initial data
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [phasesData, typesData, settingsData] = await Promise.all([
        getCyclePhases(),
        getExerciseTypes(),
        getFitnessSettings(),
      ]);
      setPhases(phasesData);
      setExerciseTypes(typesData);
      setExerciseText(settingsData.exercise_intro || "");
      setDisclaimer(settingsData.disclaimer || "");
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Load exercises when viewing phase detail
  useEffect(() => {
    if (selectedPhase && currentView === "detail") {
      loadPhaseExercises();
    }
  }, [selectedPhase, currentView]);

  const loadPhaseExercises = async () => {
    try {
      const data = await getExercisesByPhase(selectedPhase.id);
      const grouped = {};
      exerciseTypes.forEach((type) => {
        grouped[type.name] = data.filter(
          (e) => e.exercise_type?.name === type.name,
        );
      });
      setExercises(grouped);
    } catch (error) {
      console.error("Error loading exercises:", error);
    }
  };

  // Save exercise intro text
  const handleSaveExerciseText = async () => {
    try {
      setSaving(true);
      await updateFitnessSetting("exercise_intro", exerciseText);
      toast.success("Saved successfully!");
    } catch (error) {
      console.error("Error saving:", error);
      toast.error("Error saving. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // Save disclaimer
  const handleSaveDisclaimer = async () => {
    try {
      setSaving(true);
      await updateFitnessSetting("disclaimer", disclaimer);
      toast.success("Saved successfully!");
    } catch (error) {
      console.error("Error saving:", error);
      toast.error("Error saving. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // Delete exercise handler
  const handleDeleteExercise = async (exercise) => {
    if (!confirm("Are you sure you want to delete this exercise?")) return;
    try {
      if (exercise.phase_exercise_id) {
        await removeExerciseFromPhase(exercise.phase_exercise_id);
      }
      await deleteExercise(exercise.id);
      await loadPhaseExercises();
    } catch (error) {
      console.error("Error deleting exercise:", error);
      toast.error("Error deleting exercise. Please try again.");
    }
  };

  // Remove phase image handler
  const handleRemovePhaseImage = async (phase) => {
    if (!confirm("Are you sure you want to remove this image?")) return;
    try {
      await updateCyclePhase(phase.id, { image: null });
      // Update local state
      setPhases(prev => prev.map(p => 
        p.id === phase.id ? { ...p, image: null } : p
      ));
      toast.success("Image removed successfully");
    } catch (error) {
      console.error("Error removing image:", error);
      toast.error("Error removing image. Please try again.");
    }
  };

  // View Detail handler
  const handleViewDetail = (phase) => {
    setSelectedPhase(phase);
    setFocusDescription(phase?.focus_description || "");
    setCurrentView("detail");
  };

  // Save focus description handler
  const handleSaveFocusDescription = async () => {
    try {
      setSavingFocus(true);
      await updateCyclePhase(selectedPhase.id, {
        focus_description: focusDescription,
      });
      setSelectedPhase({
        ...selectedPhase,
        focus_description: focusDescription,
      });
      toast.success("Saved successfully!");
    } catch (error) {
      console.error("Error saving:", error);
      toast.error("Error saving. Please try again.");
    } finally {
      setSavingFocus(false);
    }
  };

  // Create Workout handler
  const handleCreateWorkout = () => {
    setEditingExercise(null);
    setCurrentView("workout");
  };

  // Back handlers
  const handleBackToMain = () => {
    setCurrentView("main");
    setSelectedPhase(null);
  };

  const handleBackToDetail = () => {
    setEditingExercise(null);
    setCurrentView("detail");
  };

  // Edit Phase Modal
  const EditPhaseModal = ({ phase, onClose, onSave }) => {
    const [phaseName, setPhaseName] = useState(phase?.name || "");
    const [focus, setFocus] = useState(phase?.focus || "");
    const [image, setImage] = useState(phase?.image || null);
    const [imageFile, setImageFile] = useState(null);
    const [savingPhase, setSavingPhase] = useState(false);

    const handleImageChange = (e) => {
      const file = e.target.files[0];
      if (file) {
        setImageFile(file);
        setImage(URL.createObjectURL(file));
      }
    };

    const handleSave = async () => {
      try {
        setSavingPhase(true);
        let imageUrl = image; // Start with current image state (null if removed)

        if (imageFile) {
          const path = `phases/${phase.id}-${Date.now()}.${imageFile.name.split(".").pop()}`;
          imageUrl = await uploadFile("images", path, imageFile);
        }

        const updated = await updateCyclePhase(phase.id, {
          name: phaseName,
          focus: focus,
          image: imageUrl,
        });

        onSave(updated);
      } catch (error) {
        console.error("Error updating phase:", error);
        toast.error("Error saving. Please try again.");
      } finally {
        setSavingPhase(false);
      }
    };

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl p-8 w-full max-w-md mx-4">
          <h2 className="text-xl font-semibold text-[#0A1857] text-center mb-6">
            Edit Phase Detail
          </h2>

          {/* Image Upload */}
          <div className="border-2 border-dashed border-[#0A1857] rounded-xl p-4 mb-6 relative">
            <input
              type="file"
              onChange={handleImageChange}
              className="absolute inset-0 opacity-0 cursor-pointer"
              accept="image/*"
            />
            {image ? (
              <img
                src={image}
                alt="Phase"
                className="w-full h-40 object-cover rounded-lg"
              />
            ) : (
              <div className="h-40 flex items-center justify-center">
                <FiCamera className="text-4xl text-gray-400" />
              </div>
            )}
            <div className="absolute bottom-2 right-2 flex gap-2">
              {image && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setImage(null);
                    setImageFile(null);
                  }}
                  className="bg-red-600 p-2 rounded-full hover:bg-red-700 transition-colors"
                  title="Remove image"
                >
                  <FiTrash2 className="text-white text-sm" />
                </button>
              )}
              <div className="bg-[#0A1857] p-2 rounded-full">
                <FiCamera className="text-white text-sm" />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#0A1857] mb-2">
                Phase Name
              </label>
              <input
                type="text"
                value={phaseName}
                onChange={(e) => setPhaseName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A1857]/20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0A1857] mb-2">
                Focus
              </label>
              <textarea
                value={focus}
                onChange={(e) => setFocus(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A1857]/20 resize-none"
              />
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              onClick={onClose}
              disabled={savingPhase}
              className="flex-1 bg-gray-100 text-[#0A1857] py-3 rounded-full font-medium hover:bg-gray-200 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={savingPhase}
              className="flex-1 bg-[#0A1857] text-white py-3 rounded-full font-medium hover:bg-[#0A1857]/90 transition-colors disabled:opacity-50"
            >
              {savingPhase ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Main Cycle Fitness Page
  const mainPageContent = (
    <div className="w-full">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-medium text-[#0A1857] font-[Inter]">
          Cycle Fitness
        </h1>
      </div>

      {/* Exercising with Your Cycle Section */}
      <div className="bg-white rounded-[20px] p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-lg font-semibold text-[#0A1857]">
            Exercising with Your Cycle
          </h2>
          <FiEdit2 className="text-[#0A1857] cursor-pointer" />
        </div>
        <textarea
          value={exerciseText}
          onChange={(e) => setExerciseText(e.target.value)}
          className="w-full border border-gray-200 rounded-lg p-4 h-24 resize-none focus:outline-none focus:ring-2 focus:ring-[#0A1857]/20 text-sm text-gray-600"
        />
        <div className="flex justify-end mt-4">
          <button
            onClick={handleSaveExerciseText}
            disabled={saving}
            className="bg-[#0A1857] text-white px-8 py-2 rounded-full text-sm font-medium hover:bg-[#0A1857]/90 transition-colors disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      {/* Phase Cards */}
      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {phases.map((phase) => (
            <div
              key={phase.id}
              className="bg-white rounded-[20px] overflow-hidden shadow-sm"
            >
              <div className="relative">
                {phase.image ? (
                  <img
                    src={phase.image}
                    alt={phase.name}
                    className="w-full h-40 object-cover"
                  />
                ) : (
                  <div className="w-full h-40 bg-gradient-to-br from-[#0A1857] to-[#1a3a8f] flex items-center justify-center">
                    <span className="text-white text-4xl font-bold opacity-50">
                      {phase.name?.charAt(0) || "P"}
                    </span>
                  </div>
                )}
                <div className="absolute top-3 right-3 flex gap-2">
                  {phase.image && (
                    <button
                      onClick={() => handleRemovePhaseImage(phase)}
                      className="bg-red-600 p-2 rounded-full hover:bg-red-700 transition-colors"
                      title="Remove image"
                    >
                      <FiTrash2 className="text-white text-sm" />
                    </button>
                  )}
                  <button
                    onClick={() => setEditPhaseModal(phase)}
                    className="bg-[#0A1857] p-2 rounded-full"
                    title="Edit phase"
                  >
                    <FiEdit2 className="text-white text-sm" />
                  </button>
                </div>
              </div>
              <div className="p-4 text-center">
                <h3 className="text-[#0A1857] font-semibold mb-1">
                  {phase.name}
                </h3>
                <p className="text-gray-500 text-xs mb-4">
                  {phase.focus}
                </p>
                <button
                  onClick={() => handleViewDetail(phase)}
                  className="bg-[#0A1857] text-white px-6 py-2 rounded-full text-sm font-medium hover:bg-[#0A1857]/90 transition-colors"
                >
                  View Detail
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Disclaimer Section */}
      <div className="bg-white rounded-[20px] p-6">
        <h2 className="text-lg font-semibold text-[#0A1857] mb-4">
          Disclaimer
        </h2>
        <textarea
          value={disclaimer}
          onChange={(e) => setDisclaimer(e.target.value)}
          placeholder="Description"
          className="w-full border border-gray-200 rounded-lg p-4 h-24 resize-none focus:outline-none focus:ring-2 focus:ring-[#0A1857]/20 text-sm"
        />
        <div className="flex justify-end mt-4">
          <button
            onClick={handleSaveDisclaimer}
            disabled={saving}
            className="bg-[#0A1857] text-white px-8 py-2 rounded-full text-sm font-medium hover:bg-[#0A1857]/90 transition-colors disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      {/* Edit Phase Modal */}
      {editPhaseModal && (
        <EditPhaseModal
          phase={editPhaseModal}
          onClose={() => setEditPhaseModal(null)}
          onSave={(updatedPhase) => {
            setPhases(
              phases.map((p) => (p.id === updatedPhase.id ? updatedPhase : p)),
            );
            setEditPhaseModal(null);
          }}
        />
      )}
    </div>
  );

  // Phase Detail Page (View Detail)
  const exerciseTabs = [
    `All (${Object.values(exercises).flat().length})`,
    ...exerciseTypes.map(
      (type) => `${type.name} (${exercises[type.name]?.length || 0})`,
    ),
  ];

  const filteredExercises =
    activeTab === "All"
      ? exercises
      : { [activeTab]: exercises[activeTab] || [] };

  const detailPageContent = (
    <div className="w-full">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={handleBackToMain}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <IoArrowBack className="text-xl text-[#0A1857]" />
        </button>
        <h1 className="text-xl font-medium text-[#0A1857] font-[Inter]">
          {selectedPhase?.name}
        </h1>
      </div>

      {/* Phase Title */}
      <div className="bg-white rounded-[20px] p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-lg font-semibold text-[#0A1857]">
            {selectedPhase?.name} Phase
          </h2>
          <FiEdit2 className="text-[#0A1857] cursor-pointer" />
        </div>

        <h3 className="text-sm font-medium text-[#0A1857] mb-2">
          Focus Description
        </h3>
        <textarea
          value={focusDescription}
          onChange={(e) => setFocusDescription(e.target.value)}
          className="w-full border border-gray-200 rounded-lg p-4 h-28 resize-none focus:outline-none focus:ring-2 focus:ring-[#0A1857]/20 text-sm text-gray-600"
        />
        <div className="flex justify-end mt-4">
          <button
            onClick={handleSaveFocusDescription}
            disabled={savingFocus}
            className="bg-[#0A1857] text-white px-8 py-2 rounded-full text-sm font-medium hover:bg-[#0A1857]/90 transition-colors disabled:opacity-50"
          >
            {savingFocus ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      {/* Exercises Section */}
      <div className="bg-white rounded-[20px] p-6 mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-[#0A1857]">Exercises</h2>
          <button
            onClick={handleCreateWorkout}
            className="bg-[#0A1857] text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-[#0A1857]/90 transition-colors"
          >
            + Create Workout
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {exerciseTabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab.split(" ")[0])}
              className={`px-4 py-2 rounded-full text-xs font-medium transition-colors ${
                activeTab === tab.split(" ")[0]
                  ? "bg-[#0A1857] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Exercise Groups */}
        {Object.entries(filteredExercises).map(
          ([category, categoryExercises]) =>
            categoryExercises?.length > 0 && (
              <div key={category} className="mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <h3 className="text-sm font-medium text-[#0A1857]">
                    {category}
                  </h3>
                  <span className="text-xs text-gray-500">
                    · {categoryExercises.length} exercises ▼
                  </span>
                </div>
                <div className="space-y-3">
                  {categoryExercises.map((exercise) => (
                    <div key={exercise.id} className="flex items-center gap-2">
                      <div
                        className="flex items-center bg-[#E6EEF8] rounded-xl px-4 py-2 gap-3"
                        style={{ minWidth: 0, width: "320px" }}
                      >
                        {exercise.thumbnail ? (
                          <img
                            src={exercise.thumbnail}
                            alt={exercise.name}
                            className="w-16 h-12 object-cover rounded-lg"
                          />
                        ) : (
                          <div className="w-16 h-12 bg-gradient-to-br from-[#0A1857] to-[#1a3a8f] rounded-lg flex items-center justify-center">
                            <span className="text-white text-xs font-bold opacity-70">
                              {exercise.name?.charAt(0) || "E"}
                            </span>
                          </div>
                        )}
                        <div className="flex flex-col justify-center flex-1 min-w-0">
                          <p className="text-sm font-medium text-[#0A1857] truncate">
                            {exercise.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {exercise.duration}
                          </p>
                        </div>
                        {exercise.video_url && (
                          <button
                            onClick={() =>
                              window.open(exercise.video_url, "_blank")
                            }
                            className="bg-[#0A1857] w-8 h-8 rounded-full flex justify-center items-center ml-2"
                          >
                            <BsPlay className="text-white text-lg" />
                          </button>
                        )}
                      </div>
                      <button
                        onClick={() => {
                          setEditingExercise(exercise);
                          setCurrentView("workout");
                        }}
                        className="w-7 h-7 p-1 hover:bg-gray-200 rounded-full flex justify-center items-center ml-2"
                        title="Edit Exercise"
                      >
                        <FiEdit2 className="text-[#0A1857] w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteExercise(exercise)}
                        className="w-7 h-7 p-1 hover:bg-red-100 rounded-full flex justify-center items-center ml-2"
                        title="Delete Exercise"
                      >
                        <FiTrash2 className="text-red-500 w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ),
        )}

        {Object.values(filteredExercises).flat().length === 0 && (
          <div className="text-center text-gray-500 py-8">
            No exercises found. Click "Create Workout" to add one.
          </div>
        )}
      </div>

      {/* Disclaimer Section */}
      <div className="bg-white rounded-[20px] p-6 mb-20">
        <h2 className="text-lg font-semibold text-[#0A1857] mb-4">
          Disclaimer
        </h2>
        <textarea
          value={disclaimer}
          onChange={(e) => setDisclaimer(e.target.value)}
          placeholder="Description"
          className="w-full border border-gray-200 rounded-lg p-4 h-24 resize-none focus:outline-none focus:ring-2 focus:ring-[#0A1857]/20 text-sm"
        />
        <div className="flex justify-end mt-4">
          <button
            onClick={handleSaveDisclaimer}
            disabled={saving}
            className="bg-[#0A1857] text-white px-8 py-2 rounded-full text-sm font-medium hover:bg-[#0A1857]/90 transition-colors disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );

  // Workout Details Page (Add/Edit Workout)
  const WorkoutPage = () => {
    const [exerciseType, setExerciseType] = useState(editingExercise?.exercise_type_id || "");
    const [exerciseName, setExerciseName] = useState(editingExercise?.name || "");
    const [equipment, setEquipment] = useState(editingExercise?.equipment || "");
    const [duration, setDuration] = useState(editingExercise?.duration || "");
    const [thumbnailFile, setThumbnailFile] = useState(null);
    const [thumbnailPreview, setThumbnailPreview] = useState(editingExercise?.thumbnail_url || null);
    const [videoFile, setVideoFile] = useState(null);
    const [videoPreview, setVideoPreview] = useState(editingExercise?.video_url || null);
    const [savingWorkout, setSavingWorkout] = useState(false);

    // Set default exercise type when exerciseTypes are loaded (only for new exercises)
    useEffect(() => {
      if (exerciseTypes.length > 0 && !exerciseType && !editingExercise) {
        setExerciseType(exerciseTypes[0].id);
      }
    }, [exerciseTypes, exerciseType]);

    const handleThumbnailChange = (e) => {
      const file = e.target.files[0];
      if (file) {
        setThumbnailFile(file);
        setThumbnailPreview(URL.createObjectURL(file));
      }
    };

    const handleVideoChange = (e) => {
      const file = e.target.files[0];
      if (file) {
        setVideoFile(file);
        // Create video preview URL
        setVideoPreview(URL.createObjectURL(file));
        // Auto-generate thumbnail from video if no thumbnail selected
        if (!thumbnailFile) {
          generateVideoThumbnail(file);
        }
      }
    };

    // Generate thumbnail from video first frame
    const generateVideoThumbnail = (file) => {
      const video = document.createElement('video');
      video.src = URL.createObjectURL(file);
      video.crossOrigin = 'anonymous';
      video.muted = true;
      video.currentTime = 1; // Seek to 1 second
      
      video.onloadeddata = () => {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        setThumbnailPreview(canvas.toDataURL('image/jpeg'));
        URL.revokeObjectURL(video.src);
      };
    };

    const handleSaveWorkout = async () => {
      if (!exerciseName.trim()) {
        toast.error("Please enter exercise name");
        return;
      }

      if (!exerciseType) {
        toast.error("Please select an exercise type");
        return;
      }

      try {
        setSavingWorkout(true);

        if (editingExercise) {
          // Update existing exercise
          console.log("Updating exercise:", editingExercise.id);
          
          const updates = {
            exercise_type_id: exerciseType,
            name: exerciseName,
            duration: duration,
            equipment: equipment,
          };

          // Upload new thumbnail if changed
          if (thumbnailFile) {
            const path = `thumbnails/${Date.now()}-${thumbnailFile.name}`;
            const thumbnailUrl = await uploadFile("thumbnails", path, thumbnailFile);
            updates.thumbnail_url = thumbnailUrl;
          }

          // Upload new video if changed
          if (videoFile) {
            const path = `videos/${Date.now()}-${videoFile.name}`;
            const videoUrl = await uploadFile("videos", path, videoFile);
            updates.video_url = videoUrl;
          }

          await updateExercise(editingExercise.id, updates);
          toast.success("Workout updated successfully!");
          setEditingExercise(null);
        } else {
          // Create new exercise
          console.log("Creating exercise with:", {
            exercise_type_id: exerciseType,
            name: exerciseName,
            duration: duration,
            equipment: equipment,
            hasThumbnail: !!thumbnailFile,
            hasVideo: !!videoFile,
          });

          const exercise = await createExercise(
            {
              exercise_type_id: exerciseType,
              name: exerciseName,
              duration: duration,
              equipment: equipment,
            },
            thumbnailFile,
            videoFile,
          );

          console.log("Exercise created:", exercise);

          if (selectedPhase) {
            await addExerciseToPhase(selectedPhase.id, exercise.id);
            console.log("Added to phase:", selectedPhase.id);
          }

          toast.success("Workout saved successfully!");
        }

        setExerciseName("");
        setEquipment("");
        setDuration("");
        setThumbnailFile(null);
        setThumbnailPreview(null);
        setVideoFile(null);
        setVideoPreview(null);

        handleBackToDetail();
        await loadPhaseExercises();
      } catch (error) {
        console.error("Error saving workout:", error);
        const errorMessage = error?.message || error?.error_description || "Please try again.";
        toast.error(`Error saving workout: ${errorMessage}`);
      } finally {
        setSavingWorkout(false);
      }
    };

    return (
      <div className="w-full">
        {/* Header with Save button on the right */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <button
              onClick={handleBackToDetail}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <IoArrowBack className="text-xl text-[#0A1857]" />
            </button>
            <h1 className="text-xl font-medium text-[#0A1857] font-[Inter]">
              {editingExercise ? "Edit Workout" : "Workout Details"}
            </h1>
          </div>
          <button
            onClick={handleSaveWorkout}
            disabled={savingWorkout}
            className="bg-[#0A1857] text-white px-6 py-2 rounded-full text-sm font-medium hover:bg-[#0A1857]/90 transition-colors disabled:opacity-50"
          >
            {savingWorkout ? "Saving..." : "Save"}
          </button>
        </div>

        {/* Form */}
        <div className="bg-white rounded-[20px] p-6">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Left Side - Form Fields */}
            <div className="flex-1 space-y-5">
              <div>
                <label className="block text-sm font-medium text-[#0A1857] mb-2">
                  Exercise Type
                </label>
                <div className="relative">
                  <select
                    value={exerciseType}
                    onChange={(e) => setExerciseType(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A1857]/20 appearance-none bg-white"
                  >
                    {exerciseTypes.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.name}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg
                      className="w-4 h-4 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0A1857] mb-2">
                  Exercise Name
                </label>
                <input
                  type="text"
                  value={exerciseName}
                  onChange={(e) => setExerciseName(e.target.value)}
                  placeholder="Front and Back Lunge"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A1857]/20"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0A1857] mb-2">
                  Equipment
                </label>
                <input
                  type="text"
                  value={equipment}
                  onChange={(e) => setEquipment(e.target.value)}
                  placeholder="Pilates"
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A1857]/20"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0A1857] mb-2">
                  Duration
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="0:30 secs or 2 mins"
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A1857]/20"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <FiClock className="text-gray-400" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0A1857] mb-2">
                  Upload Video File
                </label>
                <div className="relative">
                  <input
                    type="file"
                    accept="video/mp4,video/quicktime"
                    onChange={handleVideoChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <input
                    type="text"
                    placeholder="upload file .mp4 and .mov formats."
                    value={videoFile?.name || ""}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A1857]/20"
                    readOnly
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer">
                    <FiUpload className="text-gray-400" />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side - Video Thumbnail Upload */}
            <div className="lg:w-64 space-y-4">
              {/* Video Preview */}
              {videoPreview && (
                <div className="rounded-xl overflow-hidden">
                  <video
                    src={videoPreview}
                    controls
                    className="w-full h-40 object-cover rounded-lg"
                  />
                </div>
              )}
              
              {/* Thumbnail Upload */}
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center justify-center h-48 cursor-pointer hover:border-[#0A1857] transition-colors relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnailChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                {thumbnailPreview ? (
                  <img
                    src={thumbnailPreview}
                    alt="Thumbnail"
                    className="w-full h-full object-cover rounded-lg"
                  />
                ) : (
                  <>
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                      <FiUpload className="text-gray-400 text-xl" />
                    </div>
                    <p className="text-sm text-gray-500 text-center">
                      Upload Video Thumbnail
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Add More Button */}
          <div className="flex justify-end mt-8">
            <button
              onClick={handleSaveWorkout}
              disabled={savingWorkout}
              className="bg-[#0A1857] text-white px-6 py-2 rounded-full text-sm font-medium hover:bg-[#0A1857]/90 transition-colors disabled:opacity-50"
            >
              + Add More
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Render based on current view
  return (
    <div className="pr-4 min-h-screen p-4">
      {currentView === "main" && mainPageContent}
      {currentView === "detail" && detailPageContent}
      {currentView === "workout" && <WorkoutPage />}
    </div>
  );
}

export default Fitness;
