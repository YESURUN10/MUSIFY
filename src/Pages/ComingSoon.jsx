import React from 'react';
import { MdOutlineConstruction } from 'react-icons/md';

const ComingSoon = ({ title = 'This Page' }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center mb-5">
        <MdOutlineConstruction className="text-3xl text-amber-500" />
      </div>
      <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-2">
        {title}
      </h2>
      <p className="text-gray-400 dark:text-gray-500 text-sm max-w-xs">
        This section is under construction and will be available soon.
      </p>
    </div>
  );
};

export default ComingSoon;