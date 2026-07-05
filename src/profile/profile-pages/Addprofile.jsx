import React, { useState } from "react";
import { doc, setDoc } from "firebase/firestore";
import { motion } from 'framer-motion';
import toast from "react-hot-toast";
import { _DB } from "../../Backend/Firebase";
import { useMyGarage } from "../../Routes/GarageContext"; // Updated to use the custom hook

const Addprofile = () => {
  const { authuser } = useMyGarage();
  const uid = authuser?.uid;
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    firstname: "",
    lastname: "",
    DOB: "",
    age: "",
    phonenumber: "",
    Address: "",
    Gender: "",
    Country: "",
    State: "",
    City: "",
    Language: "",
    Role: 'User'
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!uid) {
      toast.error("You must be logged in to update your profile.");
      return;
    }

    try {
      setIsLoading(true);
      
      // Combine form data with existing auth data for a complete profile record
      const finalProfileData = {
        ...formData,
        email: authuser.email,
        displayName: authuser.displayName,
        photoURL: authuser.photoURL,
        updatedAt: new Date().toISOString() // Good practice for database records
      };

      const userProfileRef = doc(_DB, "user-profile", uid);
      // Using merge: true ensures we don't accidentally delete fields we didn't include
      await setDoc(userProfileRef, finalProfileData, { merge: true });
      
      toast.success("Profile Updated Successfully!");
    } catch {
      toast.error("Failed to update profile. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Reusable input styling for consistency
  const inputClass = "w-full bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white border border-gray-300 dark:border-slate-700 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all";
  const labelClass = "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5";

  return (
    <section className="w-full min-h-[calc(100vh-70px)] bg-gray-50 dark:bg-slate-950 flex flex-col items-center py-10 transition-colors duration-300">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-4xl px-4"
      >
        <header className="mb-8 text-center md:text-left">
          <h1 className="text-3xl md:text-4xl text-gray-900 dark:text-white font-extrabold tracking-tight">
            Complete Your Profile
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Tell us a bit more about yourself to personalize your experience.
          </p>
        </header>

        <main>
          <form
            className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 transition-colors duration-300"
            onSubmit={handleSubmit}
          >
            {/* Personal Details - Using CSS Grid for perfect responsiveness */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className={labelClass}>First Name</label>
                <input
                  type="text"
                  name="firstname"
                  value={formData.firstname}
                  onChange={handleChange}
                  className={inputClass}
                  required
                  placeholder="e.g. John"
                />
              </div>
              <div>
                <label className={labelClass}>Last Name</label>
                <input
                  type="text"
                  name="lastname"
                  value={formData.lastname}
                  onChange={handleChange}
                  className={inputClass}
                  required
                  placeholder="e.g. Doe"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div>
                <label className={labelClass}>Date of Birth</label>
                <input
                  type="date"
                  name="DOB"
                  value={formData.DOB}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label className={labelClass}>Age</label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  className={inputClass}
                  required
                  placeholder="e.g. 25"
                  min="1"
                />
              </div>
              <div>
                <label className={labelClass}>Phone Number</label>
                <input
                  type="tel"
                  name="phonenumber"
                  value={formData.phonenumber}
                  onChange={handleChange}
                  className={inputClass}
                  required
                  placeholder="Your contact number"
                />
              </div>
            </div>

            {/* Gender Selection */}
            <div className="mb-6">
              <label className={labelClass}>Gender</label>
              <div className="flex gap-6 mt-2">
                {["Male", "Female", "Others"].map((gender) => (
                  <label key={gender} className="flex items-center gap-2 cursor-pointer text-gray-700 dark:text-gray-300">
                    <input 
                      type="radio" 
                      name="Gender" 
                      value={gender} 
                      checked={formData.Gender === gender}
                      onChange={handleChange}
                      className="w-4 h-4 text-violet-600 focus:ring-violet-500 dark:focus:ring-violet-600 dark:bg-slate-700 dark:border-slate-600 cursor-pointer"
                    />
                    {gender}
                  </label>
                ))}
              </div>
            </div>

            {/* Address */}
            <div className="mb-6">
              <label className={labelClass}>Full Address</label>
              <textarea
                name="Address"
                value={formData.Address}
                onChange={handleChange}
                className={`${inputClass} resize-none h-24`}
                required
                placeholder="Enter your street address..."
              />
            </div>

            {/* Location Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className={labelClass}>Country</label>
                <input
                  type="text"
                  name="Country"
                  value={formData.Country}
                  onChange={handleChange}
                  className={inputClass}
                  required
                  placeholder="e.g. United States"
                />
              </div>
              <div>
                <label className={labelClass}>State / Province</label>
                <input
                  type="text"
                  name="State"
                  value={formData.State}
                  onChange={handleChange}
                  className={inputClass}
                  required
                  placeholder="e.g. California"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div>
                <label className={labelClass}>City</label>
                <input
                  type="text"
                  name="City"
                  value={formData.City}
                  onChange={handleChange}
                  className={inputClass}
                  required
                  placeholder="e.g. San Francisco"
                />
              </div>
              <div>
                <label className={labelClass}>Preferred Language</label>
                <input
                  type="text"
                  name="Language"
                  value={formData.Language}
                  onChange={handleChange}
                  className={inputClass}
                  required
                  placeholder="e.g. English"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full md:w-auto md:min-w-[200px] float-right bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white font-bold py-3 px-8 rounded-lg shadow-md shadow-violet-500/30 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center h-[52px]"
            >
              {isLoading ? (
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                "Save Profile"
              )}
            </button>
            <div className="clear-both"></div>
          </form>
        </main>
      </motion.div>
    </section>
  );
};

export default Addprofile;