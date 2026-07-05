import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { updatePassword } from 'firebase/auth';
import { MdLockOutline, MdSecurity } from 'react-icons/md';
import toast from 'react-hot-toast';
import { useMyGarage } from "../Routes/GarageContext";

const Changepassword = () => {
  const { authuser } = useMyGarage();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    // 1. Basic Validation
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    try {
      setIsLoading(true);
      // 2. Firebase Password Update
      await updatePassword(authuser, newPassword);
      
      toast.success("Password updated successfully!");
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      if (error.code === 'auth/requires-recent-login') {
        toast.error("Please log out and log back in to verify your identity before changing your password.");
      } else {
        toast.error("Failed to update password. Try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="w-full min-h-[calc(100vh-70px)] bg-gray-50 dark:bg-slate-950 transition-colors duration-300 flex items-center justify-center px-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800">
          <header className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-violet-100 dark:bg-violet-900/30 rounded-full flex items-center justify-center mb-4 text-violet-600 dark:text-violet-400">
              <MdSecurity size={32} />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Security Settings</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Protect your Musify account</p>
          </header>

          <form onSubmit={handlePasswordChange} className="space-y-6">
            {/* New Password Input */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">New Password</label>
              <div className="relative">
                <MdLockOutline className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
                <input 
                  type="password" 
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  required
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-violet-500 dark:focus:ring-violet-400 outline-none transition-all text-gray-900 dark:text-white"
                />
              </div>
            </div>

            {/* Confirm Password Input */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Confirm New Password</label>
              <div className="relative">
                <MdLockOutline className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
                <input 
                  type="password" 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  required
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-violet-500 dark:focus:ring-violet-400 outline-none transition-all text-gray-900 dark:text-white"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-violet-500/20 transition-all flex justify-center items-center h-[52px]"
            >
              {isLoading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                "Update Password"
              )}
            </button>
          </form>

          <div className="mt-8 p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/20 rounded-xl">
            <h4 className="text-amber-800 dark:text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">Important Note:</h4>
            <p className="text-amber-700 dark:text-amber-500 text-xs leading-relaxed">
              If you haven't logged in recently, Firebase may require you to re-authenticate (logout and login again) for security purposes before changing your password.
            </p>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default Changepassword;