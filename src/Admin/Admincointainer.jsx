import React from 'react';
import Adminsidebar from './Adminsidebar';
import Admincontent from './Admincontent';

const Admincointainer = () => {
  return (
    <div className="w-full flex min-h-[calc(100vh-70px)] bg-gray-50 dark:bg-slate-950 transition-colors duration-300">
      <Adminsidebar />
      <Admincontent />
    </div>
  );
};

export default Admincointainer;