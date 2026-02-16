import React, { useState, useRef } from "react";
import { FiClock } from "react-icons/fi";
import { upload } from "../../assets";

const AddCycle = ({ onSave }) => {
  const [workoutName, setWorkoutName] = useState("");
  const [title, setTitle] = useState("");
  
  // 1. Separate state for the main Cycle Image
  const [cycleImage, setCycleImage] = useState(null);
  const cycleFileInputRef = useRef(null);

  // 2. Exercises state now includes an 'image' property
  const [exercises, setExercises] = useState([
    { id: 1, name: "", duration: "", image: null }
  ]);

  // Handle Main Cycle Image
  const handleCycleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCycleImage(URL.createObjectURL(file));
    }
  };

  // Handle Individual Exercise Image
  const handleExerciseImageChange = (e, index) => {
    const file = e.target.files[0];
    if (file) {
      const newExercises = [...exercises];
      newExercises[index].image = URL.createObjectURL(file);
      setExercises(newExercises);
    }
  };

  const addExercise = () => {
    setExercises([...exercises, { id: Date.now(), name: "", duration: "", image: null }]);
  };

  const handleSubmit = () => {
    const formData = {
      workoutName,
      title,
      image: cycleImage || upload, // Main card image
      exercises: exercises // Includes individual exercise images
    };
    onSave(formData);
  };

  return (
    <div className="min-h-screen font-[Poppins]">
      <h1 className="px-2 text-xl font-medium text-[#0A1857] font-[IBM_Plex_Sans] mb-4">Menstrual</h1>
      
      {/* SECTION 1: MAIN CYCLE */}
      <div className="bg-white rounded-[20px] p-8 mb-6 shadow-sm">
        <h2 className="text-[#0A1857] text-xl font-medium mb-6">Menstrual Cycle</h2>
        <div className="flex flex-col md:flex-row gap-8 items-start">
          <div className="flex-1 w-full">
            <label className="block text-[#0A1857] text-lg font-medium mb-2">Workout Name</label>
            <input
              type="text"
              value={workoutName}
              onChange={(e) => setWorkoutName(e.target.value)}
              placeholder="In and Out Squats"
              className="w-full border text-[#4A4A4ACC] text-base font-medium border-[#0A1857] rounded-[5px] p-3 outline-none"
            />
          </div>

          <div 
            onClick={() => cycleFileInputRef.current.click()}
            className="w-full md:w-1/2 border border-dashed border-[#0A1857] rounded-xl p-6 flex flex-col items-center justify-center bg-gray-50 cursor-pointer overflow-hidden min-h-[150px]"
          >
            <input type="file" ref={cycleFileInputRef} onChange={handleCycleImageChange} className="hidden" accept="image/*" />
            {cycleImage ? (
              <img src={cycleImage} alt="Cycle Preview" className="w-full h-32 object-cover rounded-lg" />
            ) : (
              <>
                <div className="w-10 h-10 bg-[#D1DDE9] flex items-center justify-center rounded-full mb-2">
                  <img src={upload} alt="Upload" className="w-5 h-5" />
                </div>
                <span className="text-sm text-[#444444]">Upload Cycle Thumbnail</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 2: EXERCISES */}
      <div className="bg-white rounded-[20px] p-8 mb-6 shadow-sm">
        <h2 className="text-[#0A1857] text-xl font-medium mb-6">Add Title and Description</h2>
        <div className="mb-6">
          <label className="block text-lg text-[#0A1857] font-medium mb-2">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Menstrual Phase"
            className="w-1/2 border border-[#0A1857] text-[#4A4A4ACC] text-base font-medium rounded-[5px] p-3 outline-none"
          />
        </div>

        <h3 className="text-[#0A1857] text-xl font-medium mb-6">Add Exercises</h3>
        {exercises.map((ex, index) => {
          // Unique ref for each exercise image input
          const exInputRef = React.createRef();
          
          return (
            <div key={ex.id} className="flex flex-col md:flex-row gap-8 items-center mb-8 border-b border-gray-100 pb-8 last:border-0">
              <div className="flex-1 w-full space-y-4">
                <div>
                  <label className="block text-[#0A1857] text-sm font-medium mb-1">Exercise Name</label>
                  <input
                    type="text"
                    placeholder="Exercise Name"
                    className="w-full border border-[#0A1857] text-[#4A4A4ACC] text-base font-medium rounded-[5px] p-3 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[#0A1857] text-sm font-medium mb-1">Duration</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="0:30"
                      className="w-full border border-[#0A1857] text-[#4A4A4ACC] text-base font-medium rounded-[5px] p-3 outline-none"
                    />
                    <FiClock className="absolute right-3 top-4 text-[#0A1857]" />
                  </div>
                </div>
              </div>

              {/* Individual Exercise Image Upload */}
              <div 
                onClick={() => exInputRef.current.click()}
                className="w-full md:w-1/2 border border-dashed border-[#0A1857] rounded-xl p-6 flex flex-col items-center justify-center bg-gray-50 cursor-pointer overflow-hidden min-h-[150px]"
              >
                <input type="file" ref={exInputRef} onChange={(e) => handleExerciseImageChange(e, index)} className="hidden" accept="image/*" />
                {ex.image ? (
                  <img src={ex.image} alt="Exercise Preview" className="w-full h-32 object-cover rounded-lg" />
                ) : (
                  <>
                    <div className="w-10 h-10 bg-[#D1DDE9] flex items-center justify-center rounded-full mb-2">
                      <img src={upload} alt="Upload" className="w-5 h-5" />
                    </div>
                    <span className="text-sm text-[#444444]">Upload Exercise Thumbnail</span>
                  </>
                )}
              </div>
            </div>
          );
        })}
        <div className="flex justify-end">
          <button onClick={addExercise} className="bg-[#0A1857] text-white px-6 py-1 rounded-full text-lg font-medium cursor-pointer">+ Add More</button>
        </div>
      </div>

      {/* SECTION 3: DISCLAIMER */}
      <div className="bg-white rounded-[20px] p-8 shadow-sm">
        <h2 className="text-[#0A1857] text-xl font-medium mb-4">Disclaimer</h2>
        <textarea
          placeholder="Description"
          className="w-full border border-[#0A1857] text-[#4A4A4ACC] text-base font-medium rounded-[5px] p-4 h-[121px] outline-none mb-6"
        />
        <div className="flex justify-end">
          <button onClick={handleSubmit} className="bg-[#0A1857] cursor-pointer text-white px-10 py-2 rounded-full text-lg font-medium">Save</button>
        </div>
      </div>
    </div>
  );
};

export default AddCycle;