import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { doc, onSnapshot } from 'firebase/firestore';
import {
  MdHome, MdClose, MdLogin, MdPersonAdd,
  MdAdminPanelSettings, MdAccountCircle,
  MdLogout, MdSearch, MdQueueMusic, MdFavorite,
} from 'react-icons/md';
import { useMyGarage } from '../Routes/GarageContext';
import { _DB } from '../Backend/Firebase';
import { getUserPlaylists } from '../utils/playlists';

const MobileDrawer = ({ isOpen, onClose, searchQuery, onSearchChange }) => {
  const { authuser, handlelogout } = useMyGarage();
  const [profile, setProfile] = useState(null);
  const [playlists, setPlaylists] = useState([]);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  // Load profile for admin check
  useEffect(() => {
    if (!authuser?.uid) { setProfile(null); return; }
    const ref = doc(_DB, 'user-profile', authuser.uid);
    const unsub = onSnapshot(ref, (snap) => {
      setProfile(snap.exists() ? snap.data() : null);
    });
    return () => unsub();
  }, [authuser]);

  // Load playlists
  useEffect(() => {
    if (!authuser) { setPlaylists([]); return; }
    getUserPlaylists(authuser.uid).then(setPlaylists).catch(() => {});
  }, [authuser]);

  const isAdmin = profile?.Role?.toLowerCase() === 'admin' ||
                  profile?.role?.toLowerCase() === 'admin';

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all ${
      isActive
        ? 'bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300'
        : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800'
    }`;

  const getInitials = (name) => {
    if (!name) return '?';
    return name.trim().split(' ').filter(Boolean).slice(0, 2)
      .map((w) => w[0].toUpperCase()).join('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200]"
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed top-0 left-0 h-full w-[300px] bg-white dark:bg-slate-900 z-[300] flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-slate-800">
              <span className="text-lg font-black tracking-tight text-gray-900 dark:text-white">
                Musi<span className="text-violet-600 dark:text-violet-400">Fy</span>
              </span>
              <button
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-500 dark:text-gray-400 transition-colors"
                aria-label="Close menu"
              >
                <MdClose className="text-xl" />
              </button>
            </div>

            {/* Search bar */}
            <div className="px-4 py-3 border-b border-gray-100 dark:border-slate-800">
              <div className="relative">
                <MdSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xl pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search albums, artists..."
                  value={searchQuery}
                  onChange={onSearchChange}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-100 dark:bg-slate-800 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 transition-all"
                />
              </div>
            </div>

            {/* Nav links */}
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">

              {!authuser ? (
                <>
                  <p className="px-4 py-2 text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">
                    Account
                  </p>
                  <NavLink to="/login" className={linkClass} onClick={onClose}>
                    <MdLogin className="text-xl flex-shrink-0" /> Login
                  </NavLink>
                  <NavLink to="/register" className={linkClass} onClick={onClose}>
                    <MdPersonAdd className="text-xl flex-shrink-0" /> Register
                  </NavLink>
                </>
              ) : (
                <>
                  {/* User info card */}
                  <NavLink
                    to="/userprofile"
                    onClick={onClose}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors mb-2"
                  >
                    {authuser.photoURL ? (
                      <img
                        src={authuser.photoURL}
                        alt="profile"
                        className="w-10 h-10 rounded-full object-cover border-2 border-violet-300 dark:border-violet-700 flex-shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                        {getInitials(authuser.displayName)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                        {authuser.displayName}
                      </p>
                      <p className="text-xs text-gray-400 truncate">{authuser.email}</p>
                    </div>
                  </NavLink>

                  <div className="h-px bg-gray-100 dark:bg-slate-800 mx-2 mb-2" />

                  <p className="px-4 py-2 text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">
                    Navigation
                  </p>

                  <NavLink to="/" end className={linkClass} onClick={onClose}>
                    <MdHome className="text-xl flex-shrink-0" /> Home
                  </NavLink>

                  <NavLink to="/userprofile/liked" className={linkClass} onClick={onClose}>
                    <MdFavorite className="text-xl flex-shrink-0 text-red-400" /> Liked Songs
                  </NavLink>

                  <NavLink to="/userprofile" className={linkClass} onClick={onClose}>
                    <MdAccountCircle className="text-xl flex-shrink-0" /> My Profile
                  </NavLink>

                  {isAdmin && (
                    <NavLink to="/admin" className={linkClass} onClick={onClose}>
                      <MdAdminPanelSettings className="text-xl flex-shrink-0 text-amber-500" />
                      <span className="text-amber-600 dark:text-amber-400">Admin Panel</span>
                    </NavLink>
                  )}

                  {/* Playlists */}
                  {playlists.length > 0 && (
                    <>
                      <div className="h-px bg-gray-100 dark:bg-slate-800 mx-2 my-2" />
                      <p className="px-4 py-1 text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">
                        Playlists
                      </p>
                      {playlists.map((pl) => (
                        <NavLink
                          key={pl.id}
                          to={`/userprofile/playlists/${pl.id}`}
                          state={pl}
                          className={linkClass}
                          onClick={onClose}
                        >
                          <MdQueueMusic className="text-xl flex-shrink-0 text-violet-400" />
                          <span className="truncate">{pl.name}</span>
                        </NavLink>
                      ))}
                    </>
                  )}
                </>
              )}
            </nav>

            {/* Bottom — logout */}
            {authuser && (
              <div className="px-3 py-4 border-t border-gray-100 dark:border-slate-800">
                <button
                  onClick={() => { handlelogout(); onClose(); }}
                  className="flex items-center gap-3 w-full px-4 py-3.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  <MdLogout className="text-xl flex-shrink-0" /> Logout
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default MobileDrawer;