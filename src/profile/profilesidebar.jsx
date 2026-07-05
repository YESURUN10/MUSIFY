import React from 'react';
import { NavLink } from 'react-router-dom';
import { FaUserAlt, FaAddressCard } from 'react-icons/fa';
import { MdAddAPhoto, MdOutlinePublishedWithChanges, MdSettings, MdFavorite, MdQueueMusic } from 'react-icons/md';

const Profilesidebar = () => {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300'
        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800'
    }`;

  return (
    <aside className="w-64 flex-shrink-0 min-h-[calc(100vh-70px)] bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-800 p-4 transition-colors duration-300">
      <p className="px-4 py-2 text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-2">
        Account
      </p>
      <nav>
        <ul className="flex flex-col gap-1">
          <li><NavLink to="/userprofile" end className={linkClass}><FaUserAlt className="text-base" /> My Account</NavLink></li>
          <li><NavLink to="addprofile" className={linkClass}><FaAddressCard className="text-base" /> Edit Profile</NavLink></li>
          <li><NavLink to="changepassword" className={linkClass}><MdOutlinePublishedWithChanges className="text-lg" /> Change Password</NavLink></li>
          <li><NavLink to="uploadphoto" className={linkClass}><MdAddAPhoto className="text-lg" /> Upload Photo</NavLink></li>
          <li><NavLink to="liked" className={linkClass}><MdFavorite className="text-lg text-red-400" /> Liked Songs</NavLink></li>
          <li><NavLink to="playlists" className={linkClass}><MdQueueMusic className="text-lg text-violet-500" /> My Playlists</NavLink></li>
          <li><NavLink to="settings" className={linkClass}><MdSettings className="text-lg" /> Settings</NavLink></li>
        </ul>
      </nav>
    </aside>
  );
};

export default Profilesidebar;