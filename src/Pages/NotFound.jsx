import React from 'react';
import { NavLink, useRouteError } from 'react-router-dom';
import { MdMusicOff } from 'react-icons/md';

const NotFound = () => {
  let error = null;
  try {
    error = useRouteError();
  } catch {
    // useRouteError() throws when not inside an errorElement — safe to ignore
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4 bg-white dark:bg-slate-950">
      <MdMusicOff className="text-8xl text-gray-200 dark:text-gray-700 mb-6" />
      <h1 className="text-6xl font-black text-gray-900 dark:text-white mb-2">404</h1>
      <p className="text-xl font-semibold text-gray-500 dark:text-gray-400 mb-2">
        Page not found
      </p>
      <p className="text-gray-400 dark:text-gray-500 mb-8 max-w-sm text-sm">
        {error?.statusText || error?.message || "This page doesn't exist or was moved."}
      </p>
      <NavLink
        to="/"
        className="px-8 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl transition-colors shadow-lg shadow-violet-500/20"
      >
        Back to Home
      </NavLink>
    </div>
  );
};

export default NotFound;