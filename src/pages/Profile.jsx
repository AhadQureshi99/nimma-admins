import { useState, useRef, useEffect } from "react";
import toast from "react-hot-toast";
import { deleteIcon, edit, profileImg } from "../assets";
import { authService } from "../services";
import { uploadFile } from "../lib/supabase";

const Profile = () => {
  const fileRef = useRef(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);

  const [profile, setProfile] = useState({
    id: null,
    name: "",
    role: "Admin",
    email: "",
    password: "",
    region: "",
    address: "",
    contact: "",
    image: profileImg,
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setIsLoading(true);
    try {
      const storedUser = localStorage.getItem("adminUser");
      if (storedUser) {
        const user = JSON.parse(storedUser);
        const { data } = await authService.getProfile(user.id);
        if (data) {
          setProfile({
            id: data.id,
            name: data.name || "",
            role: data.role || "Admin",
            email: data.email || "",
            password: "",
            region: data.region || "",
            address: data.address || "",
            contact: data.phone || "",
            image: data.avatar_url || profileImg,
          });
        }
      }
    } catch (err) {
      console.error("Error loading profile:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setProfile({ ...profile, image: reader.result });
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!profile.id) return;
    setIsSaving(true);
    try {
      let avatarUrl = profile.image;
      if (imageFile) {
        const { url } = await uploadFile(
          imageFile,
          "profiles",
          `avatar_${profile.id}_${Date.now()}`,
        );
        if (url) avatarUrl = url;
      }
      const updateData = {
        name: profile.name,
        email: profile.email,
        phone: profile.contact,
        region: profile.region,
        address: profile.address,
        avatar_url: avatarUrl,
      };
      if (profile.password && profile.password.length >= 6) {
        updateData.password_hash = profile.password;
      }
      const { error } = await authService.updateProfile(profile.id, updateData);
      if (!error) {
        const storedUser = localStorage.getItem("adminUser");
        if (storedUser) {
          const user = JSON.parse(storedUser);
          localStorage.setItem(
            "adminUser",
            JSON.stringify({ ...user, ...updateData }),
          );
        }
        setIsEditing(false);
        setImageFile(null);
        toast.success("Profile updated successfully!");
      } else {
        toast.error("Error updating profile: " + error);
      }
    } catch (err) {
      console.error("Error saving profile:", err);
      toast.error("Error saving profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this profile?")) {
      toast.error("Profile deletion is disabled for safety");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0A1857]"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="w-full relative px-2">
        {/* Header */}
        <div className="flex justify-between items-start">
          <h1 className="text-2xl font-medium text-[#0A1857] font-[IBM_Plex_Sans]">
            Profile
          </h1>

          <div className="flex gap-3">
            <div
              onClick={() => setIsEditing((prev) => !prev)}
              className="p-2 rounded-full border border-[#0A1857] flex items-center justify-center"
            >
              <img src={edit} alt="edit" className="w-6 h-6" />
            </div>

            <div
              onClick={handleDelete}
              className="p-2 rounded-full border border-[#0A1857] flex items-center justify-center"
            >
              <img src={deleteIcon} alt="delete" className="w-6 h-6 " />
            </div>
          </div>
        </div>

        {/* Profile Image */}
        <div className="flex flex-col items-center mt-6">
          <div
            className="relative cursor-pointer"
            onClick={() => isEditing && fileRef.current.click()}
          >
            <img
              src={profile.image}
              alt="profile"
              className="w-[130px] h-[130px] rounded-full object-cover"
            />
            {isEditing && (
              <div className="absolute inset-0 bg-black/30 rounded-full flex items-center justify-center text-white text-xs">
                Change
              </div>
            )}
          </div>

          <input
            type="file"
            ref={fileRef}
            hidden
            accept="image/*"
            onChange={handleImageChange}
          />

          <h2 className="mt-1 text-[30px] font-[Inter] font-semibold text-[#363636]">
            {profile.name}
          </h2>
          <p className="text-2xl font-[Inter] font-medium text-[#533A3A]">
            {profile.role}
          </p>
        </div>

        {/* Form */}
        <div className="w-[85%] mx-auto grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-26 mt-10 pr-12">
          {[
            ["Name", "name"],
            ["Region", "region"],
            ["Email", "email"],
            ["Address", "address"],
            ["Password", "password"],
            ["Contact No.", "contact"],
          ].map(([label, key]) => (
            <div key={key}>
              <label className="text-lg text-[#5E5E5E] font-[Inter]">
                {label}
              </label>
              <input
                type={key === "password" ? "password" : "text"}
                name={key}
                value={profile[key]}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full mt-1 px-4 py-2 rounded-md bg-white text-lg text-[#533A3A] outline-none ${
                  isEditing
                    ? "border border-gray-300"
                    : "border border-transparent"
                }`}
              />
            </div>
          ))}
        </div>

        <div className="flex justify-end mt-10">
          <button
            onClick={handleSave}
            disabled={isSaving || !isEditing}
            className="bg-[#0A1857] font-[Inter] font-semibold text-white px-10 py-3 rounded-full hover:bg-[#081446] disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
