// Routes/GarageContext.js — no change needed

// Navbar-Block/Menu.jsx
import { doc, onSnapshot } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { _DB } from '../Backend/Firebase';
import { useMyGarage } from '../Routes/GarageContext';
import { MdAdminPanelSettings } from 'react-icons/md';

const getInitials = (name) => {
  if (!name) return '?';
  return name.trim().split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
};

const Menu = () => {
  const { authuser, handlelogout } = useMyGarage();
  const uid = authuser?.uid;
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setProfile(null);
      setProfileLoading(false);
      return;
    }
    const ref = doc(_DB, 'user-profile', uid);
    const unsub = onSnapshot(ref, (snap) => {
      setProfile(snap.exists() ? snap.data() : null);
      setProfileLoading(false);
    });
    return () => unsub();
  }, [uid]);

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
      isActive
        ? 'bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300'
        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800'
    }`;

  if (!authuser) {
    return (
      <ul className="flex items-center gap-2">
        <li><NavLink className={linkClass} to="/login">Login</NavLink></li>
        <li>
          <NavLink to="/register" className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors shadow-md shadow-violet-500/20 whitespace-nowrap">
            Register
          </NavLink>
        </li>
      </ul>
    );
  }

  const initials = getInitials(authuser.displayName);

  // ✅ Case-insensitive check — handles 'Admin', 'admin', 'ADMIN'
  const isAdmin = profile?.Role?.toLowerCase() === 'admin' ||
                  profile?.role?.toLowerCase() === 'admin';

  return (
    <ul className="flex items-center gap-1 sm:gap-2">
      <li className="hidden sm:block">
        <NavLink className={linkClass} to="/" end>Home</NavLink>
      </li>

      {/* ✅ Admin link — shows once profile loads and role matches */}
      {!profileLoading && isAdmin && (
        <li>
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                  : 'text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20'
              }`
            }
          >
            <MdAdminPanelSettings className="text-base" />
            <span className="hidden md:inline">Admin</span>
          </NavLink>
        </li>
      )}

      <li>
        <NavLink to="/userprofile" className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors group">
          {authuser.photoURL ? (
            <img src={authuser.photoURL} alt="profile" className="w-8 h-8 rounded-full object-cover border-2 border-violet-300 dark:border-violet-700 flex-shrink-0" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 border-2 border-violet-300 dark:border-violet-700">
              {initials}
            </div>
          )}
          <span className="hidden md:block text-sm font-medium text-gray-700 dark:text-gray-200 max-w-[100px] truncate">
            {authuser.displayName}
          </span>
        </NavLink>
      </li>

      <li>
        <button onClick={handlelogout} className="px-3 py-2 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors whitespace-nowrap">
          Logout
        </button>
      </li>
    </ul>
  );
};

export default Menu;