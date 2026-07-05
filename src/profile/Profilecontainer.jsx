import React from 'react';
import Profilesidebar from './profilesidebar';
import { Outlet } from 'react-router-dom';

const Profilecontainer = () => {
  return (
    <div className="flex min-h-[calc(100vh-70px)] bg-gray-50 dark:bg-slate-950 transition-colors duration-300">
      <Profilesidebar />
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default Profilecontainer;