import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { doc, onSnapshot } from 'firebase/firestore';
import { motion } from "framer-motion";
import { FaUserTimes, FaUserEdit } from "react-icons/fa";
import { _DB } from '../../Backend/Firebase';
import { useMyGarage } from '../../Routes/GarageContext'; // <-- Using the new custom hook

const Myaccount = () => {
  const { authuser } = useMyGarage(); // Linter/Vite fix
  const uid = authuser?.uid;
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setProfile(null);
      setIsLoading(false);
      return;
    }

    const userDoc = doc(_DB, "user-profile", uid);
    const unsubscribe = onSnapshot(userDoc, (userInfo) => {
      if (userInfo.exists()) {
        setProfile(userInfo.data());
      } else {
        setProfile(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [uid]);

  // Global loading state to prevent layout jumps
  if (!authuser || isLoading) {
    return (
      <div className="w-full h-[calc(100vh-70px)] flex flex-col items-center justify-center bg-gray-50 dark:bg-slate-950 transition-colors">
        <div className="w-12 h-12 border-4 border-violet-200 dark:border-slate-800 border-t-violet-600 dark:border-t-violet-500 rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 dark:text-gray-400 font-medium">Loading profile...</p>
      </div>
    );
  }

  // Reusable component for the info cards
  const InfoCard = ({ label, value }) => (
    <div className="flex flex-col bg-gray-50 dark:bg-slate-800/50 p-4 rounded-xl border border-gray-100 dark:border-gray-800 transition-colors">
      <span className="text-sm text-gray-500 dark:text-gray-400 font-medium mb-1">{label}</span>
      <span className="text-gray-900 dark:text-white font-semibold text-lg">{value || "—"}</span>
    </div>
  );

  return (
    <section className="w-full min-h-[calc(100vh-70px)] bg-gray-50 dark:bg-slate-950 transition-colors duration-300 py-10 px-4 flex flex-col items-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-4xl"
      >
        {/* Profile Header Banner */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 overflow-hidden transition-colors">
          {/* Banner Image / Gradient */}
          <div className="h-32 md:h-48 bg-gradient-to-r from-violet-600 to-purple-600 w-full relative"></div>
          
          {/* Avatar & Basic Info */}
          <div className="px-6 pb-6 md:px-10 md:pb-10 relative flex flex-col md:flex-row items-center md:items-end -mt-16 md:-mt-20 mb-4 gap-4 md:gap-6">
            <img 
              src={authuser?.photoURL || "https://rb.gy/49sj5w"} 
              alt="Profile avatar" 
              className="w-32 h-32 md:w-40 md:h-40 object-cover rounded-full border-4 border-white dark:border-slate-900 shadow-lg bg-white dark:bg-slate-800 relative z-10"
            />
            <div className="text-center md:text-left flex-1 mt-2 md:mt-0">
              <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">{authuser?.displayName}</h1>
              <p className="text-gray-500 dark:text-gray-400 font-medium">{authuser?.email}</p>
            </div>
            
            {/* Edit Profile Button (Visible if profile exists) */}
            {profile && (
              <NavLink 
                to="/userprofile/addprofile"
                className="mt-4 md:mt-0 flex items-center gap-2 px-5 py-2.5 bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 hover:bg-violet-200 dark:hover:bg-violet-900/50 rounded-lg font-bold transition-colors"
              >
                <FaUserEdit /> Edit Details
              </NavLink>
            )}
          </div>

          {/* Profile Details Section */}
          <div className="px-6 md:px-10 pb-8">
            {profile ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mt-6 border-t border-gray-100 dark:border-gray-800 pt-8">
                <InfoCard label="Full Name" value={`${profile.firstname} ${profile.lastname}`} />
                <InfoCard label="Age" value={profile.age} />
                <InfoCard label="Date of Birth" value={profile.DOB} />
                <InfoCard label="Gender" value={profile.Gender} />
                <InfoCard label="Phone Number" value={profile.phonenumber} />
                <InfoCard label="Preferred Language" value={profile.Language} />
                
                <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mt-2">
                  <InfoCard label="Country" value={profile.Country} />
                  <InfoCard label="State" value={profile.State} />
                  <InfoCard label="City" value={profile.City} />
                </div>

                <div className="md:col-span-2 mt-2">
                  <div className="flex flex-col bg-gray-50 dark:bg-slate-800/50 p-4 rounded-xl border border-gray-100 dark:border-gray-800 transition-colors">
                    <span className="text-sm text-gray-500 dark:text-gray-400 font-medium mb-1">Full Address</span>
                    <span className="text-gray-900 dark:text-white font-semibold text-base leading-relaxed">{profile.Address || "—"}</span>
                  </div>
                </div>
              </div>
            ) : (
              /* Empty State if no profile data exists */
              <div className="flex flex-col items-center justify-center py-12 text-center border-t border-gray-100 dark:border-gray-800">
                <div className="w-24 h-24 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mb-6">
                  <FaUserTimes className="text-red-500 text-4xl" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Profile Incomplete</h2>
                <p className="text-gray-500 dark:text-gray-400 max-w-md mb-8">
                  We don't have your personal details on file yet. Update your profile to get the most out of MusiFy.
                </p>
                <NavLink to='/userprofile/addprofile'>
                  <button className="bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 px-8 rounded-lg shadow-md shadow-violet-500/30 transition-all hover:-translate-y-0.5">
                    Complete Profile
                  </button>
                </NavLink>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
}

export default Myaccount;