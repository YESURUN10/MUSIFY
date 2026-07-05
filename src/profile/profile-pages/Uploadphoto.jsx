import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { updateProfile } from 'firebase/auth';
import { motion } from "framer-motion";
import toast from 'react-hot-toast';
import { MdCloudUpload } from "react-icons/md";
import { useMyGarage } from '../../Routes/GarageContext'; // <-- Vite Fast Refresh fix

const Uploadphoto = () => {
  const { authuser } = useMyGarage();
  const navigate = useNavigate();
  
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(authuser?.photoURL || null);
  const [isLoading, setIsLoading] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // 1. Client-Side Validation: Ensure it's an image and under 5MB
    if (!file.type.startsWith('image/')) {
      toast.error("Please select a valid image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5MB.");
      return;
    }

    setPhotoFile(file);
    // Create a temporary local URL to show the user what they just picked
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!photoFile) {
      toast.error("Please select an image to upload first.");
      return;
    }

    try {
      setIsLoading(true);

      // 2. Prepare FormData for Cloudinary
      const data = new FormData();
      data.append("file", photoFile);
      data.append("upload_preset", "music_musify");
      data.append("cloud_name", "dwijlzdy6");
      
      // 3. Upload to Cloudinary
      const response = await fetch("https://api.cloudinary.com/v1_1/dwijlzdy6/image/upload", {
        method: "POST",
        body: data
      });

      if (!response.ok) throw new Error("Cloudinary upload failed");

      const result = await response.json();
      const imageUrl = result.secure_url;

      // 4. Update Firebase Auth Profile
      await updateProfile(authuser, {
        photoURL: imageUrl
      });
      
      toast.success("Profile photo updated successfully!");
      
      // Redirect back to profile page after success
      setTimeout(() => navigate('/userprofile'), 1500);

    } catch {
      toast.error("Failed to upload photo. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="w-full min-h-[calc(100vh-70px)] bg-gray-50 dark:bg-slate-950 flex flex-col items-center justify-center transition-colors duration-300 py-10 px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <header className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Profile Photo
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Upload a picture to customize your account
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 transition-colors duration-300 flex flex-col items-center"
        >
          {/* Custom File Upload UI */}
          <div className="w-full flex flex-col items-center mb-8">
            <div className="relative group cursor-pointer">
              {/* Preview Image */}
              <div className="w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden border-4 border-gray-100 dark:border-slate-800 shadow-lg bg-gray-50 dark:bg-slate-800 flex items-center justify-center relative z-10 transition-transform group-hover:scale-105">
                {photoPreview ? (
                  <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <MdCloudUpload className="text-gray-400 text-5xl" />
                )}
              </div>
              
              {/* Hidden File Input mapped to the whole container */}
              <label className="absolute inset-0 z-20 cursor-pointer flex items-center justify-center rounded-full bg-black/0 group-hover:bg-black/40 transition-colors">
                <span className="text-white font-bold opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md">
                  Change
                </span>
                <input 
                  type="file" 
                  accept="image/*"
                  className="hidden" 
                  onChange={handleFileChange} 
                />
              </label>
            </div>
            
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-4 font-medium text-center">
              Click the image above to select a file.<br/>
              <span className="text-xs font-normal">Max size: 5MB</span>
            </p>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading || !photoFile}
            className="w-full bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white font-bold py-3 px-4 rounded-lg shadow-md shadow-violet-500/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center h-[52px]"
          >
            {isLoading ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              "Upload & Save"
            )}
          </button>

          {/* Back Link */}
          <div className="mt-6 text-center text-sm">
            <NavLink 
              to="/userprofile" 
              className="text-violet-600 dark:text-violet-400 font-medium hover:text-violet-700 dark:hover:text-violet-300 hover:underline transition-colors flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
              </svg>
              Back to profile
            </NavLink>
          </div>
        </form>
      </motion.div>
    </section>
  );
};

export default Uploadphoto;