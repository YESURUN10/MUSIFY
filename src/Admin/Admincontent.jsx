import React from 'react';
import { Outlet } from 'react-router-dom';

const Admincontent = () => {
  return (
    <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-slate-950 transition-colors duration-300">
      <Outlet />
    </main>
  );
};

export default Admincontent;