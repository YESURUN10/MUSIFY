import React, { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { IoMdEye, IoMdEyeOff } from "react-icons/io";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { _Auth } from "../Backend/Firebase";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [data, setData] = useState({
    Useremail: '',
    Userpassword: '',
  });

  const handleChange = (e) => {
    setData({ ...data, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;

    try {
      setIsLoading(true);
      const userCredential = await signInWithEmailAndPassword(
        _Auth,
        data.Useremail,
        data.Userpassword
      );

      if (userCredential.user.emailVerified) {
        toast.success("Welcome back to MusiFy!");
        // ✅ Redirects back to the page they tried to visit, or home
        navigate(from, { replace: true });
      } else {
        toast.error("Please verify your email before logging in.");
      }
    } catch (err) {
      if (
        err.code === 'auth/user-not-found' ||
        err.code === 'auth/wrong-password' ||
        err.code === 'auth/invalid-credential'
      ) {
        toast.error("Invalid email or password.");
      } else if (err.code === 'auth/too-many-requests') {
        toast.error("Too many failed attempts. Please try again later.");
      } else {
        toast.error("Login failed. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="w-full min-h-[calc(100vh-70px)] flex flex-col items-center justify-center bg-gray-50 dark:bg-slate-950 transition-colors duration-300 px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Welcome Back
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Sign in to continue to MusiFy
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 transition-colors duration-300"
        >
          {/* Email */}
          <div className="mb-5">
            <label
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              htmlFor="email"
            >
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
              className="w-full bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white border border-gray-300 dark:border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all placeholder-gray-400 dark:placeholder-gray-500"
            />
          </div>

          {/* Password */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <label
                className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                htmlFor="pass"
              >
                Password
              </label>
              <NavLink
                to="/resetpassword"
                className="text-sm text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300 font-medium transition-colors"
              >
                Forgot password?
              </NavLink>
            </div>
            <div className="relative">
              <input
                id="pass"
                type={showPassword ? "text" : "password"}
                name="Userpassword"
                value={data.Userpassword}
                onChange={handleChange}
                placeholder="Enter your password"
                required
                className="w-full bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white border border-gray-300 dark:border-slate-700 rounded-xl px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all placeholder-gray-400 dark:placeholder-gray-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors focus:outline-none"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword
                  ? <IoMdEye className="text-xl" />
                  : <IoMdEyeOff className="text-xl" />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white font-bold py-3 px-4 rounded-xl shadow-md shadow-violet-500/30 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center h-[52px]"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              "Sign In"
            )}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-gray-200 dark:bg-slate-700" />
            <span className="text-xs text-gray-400 font-medium">OR</span>
            <div className="flex-1 h-px bg-gray-200 dark:bg-slate-700" />
          </div>

          {/* Register link */}
          <div className="text-center text-sm text-gray-600 dark:text-gray-400">
            New to MusiFy?{" "}
            <NavLink
              to="/register"
              className="text-violet-600 dark:text-violet-400 font-bold hover:underline"
            >
              Create an account
            </NavLink>
          </div>
        </form>

        {/* Back to home */}
        <p className="text-center mt-5 text-sm text-gray-400">
          <NavLink to="/" className="hover:text-violet-500 transition-colors">
            ← Back to home
          </NavLink>
        </p>
      </motion.div>
    </section>
  );
};

export default Login;