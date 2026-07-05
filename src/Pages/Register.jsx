import React, { useState } from 'react';
import { createUserWithEmailAndPassword, sendEmailVerification, updateProfile } from 'firebase/auth';
import { IoMdEye, IoMdEyeOff } from 'react-icons/io';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from "framer-motion";
import toast from 'react-hot-toast';
import { _Auth } from '../Backend/Firebase';

const Register = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [data, setData] = useState({
    Username: '',
    Useremail: '',
    Userpassword: '',
    Userconfirmpassword: ''
  });

  const handleChange = (e) => {
    setData({ ...data, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prevent double submission
    if (isLoading) return;

    // 1. Client-Side Validation
    if (data.Userpassword !== data.Userconfirmpassword) {
      toast.error("Passwords do not match!");
      return;
    }

    if (data.Userpassword.length < 6) {
      toast.error("Password must be at least 6 characters long.");
      return;
    }

    try {
      setIsLoading(true);

      // 2. Create the User in Firebase
      const userCredential = await createUserWithEmailAndPassword(_Auth, data.Useremail, data.Userpassword);

      // 3. Update the User's Profile with Name and Default Avatar
      await updateProfile(userCredential.user, {
        displayName: data.Username,
        photoURL: "https://rb.gy/49sj5w"
      });

      // 4. Send the Verification Email
      await sendEmailVerification(userCredential.user);
      
      toast.success("Account created! Please check your email to verify your account.");
      
      // Send them to login so they can sign in after verifying
      navigate('/login');

    } catch (err) {
      // 5. Friendly Error Handling
      if (err.code === 'auth/email-already-in-use') {
        toast.error("An account with this email already exists.");
      } else if (err.code === 'auth/invalid-email') {
        toast.error("Please enter a valid email address.");
      } else if (err.code === 'auth/weak-password') {
        toast.error("Your password is too weak.");
      } else {
        toast.error("Registration failed. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="w-full min-h-[calc(100vh-70px)] flex flex-col items-center justify-center bg-gray-50 dark:bg-slate-950 transition-colors duration-300 px-4 py-10 pb-20">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Create Account
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Join MusiFy and start your musical journey
          </p>
        </div>

        <form 
          onSubmit={handleSubmit} 
          className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 transition-colors duration-300"
        >
          {/* Username */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2" htmlFor="name">
              Username
            </label>
            <input 
              id="name" 
              type="text" 
              name="Username"
              value={data.Username}
              onChange={handleChange}
              placeholder="How should we call you?" 
              required 
              className="w-full bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white border border-gray-300 dark:border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
            />
          </div>

          {/* Email */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2" htmlFor="email">
              Email Address
            </label>
            <input 
              id="email" 
              type="email" 
              name="Useremail"
              value={data.Useremail}
              onChange={handleChange}
              placeholder="name@example.com"
              required 
              className="w-full bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white border border-gray-300 dark:border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
            />
          </div>

          {/* Password */}
          <div className="mb-5 relative">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2" htmlFor="pass">
              Password
            </label>
            <div className="relative">
              <input 
                id="pass" 
                type={showPassword ? "text" : "password"} 
                name="Userpassword"
                value={data.Userpassword}
                onChange={handleChange}
                placeholder="Create a password (min 6 chars)" 
                required 
                className="w-full bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white border border-gray-300 dark:border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 focus:outline-none"
              >
                {showPassword ? <IoMdEye className="text-xl"/> : <IoMdEyeOff className="text-xl"/>}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="mb-8 relative">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2" htmlFor="cpass">
              Confirm Password
            </label>
            <div className="relative">
              <input 
                id="cpass" 
                type={showConfirmPassword ? "text" : "password"} 
                name="Userconfirmpassword"
                value={data.Userconfirmpassword}
                onChange={handleChange}
                placeholder="Repeat your password" 
                required 
                className="w-full bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white border border-gray-300 dark:border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all pr-12"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 focus:outline-none"
              >
                {showConfirmPassword ? <IoMdEye className="text-xl"/> : <IoMdEyeOff className="text-xl"/>}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white font-bold py-3 px-4 rounded-lg shadow-md shadow-violet-500/30 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center h-[52px]"
          >
            {isLoading ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              "Register"
            )}
          </button>

          {/* Login Link */}
          <div className="mt-8 text-center text-sm text-gray-600 dark:text-gray-400">
            Already a member?{" "}
            <NavLink to="/login" className="text-violet-600 dark:text-violet-400 font-bold hover:underline">
              Sign In here
            </NavLink>
          </div>
        </form>
      </motion.div>
    </section>
  );
};

export default Register;