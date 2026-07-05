import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  MdLibraryMusic,
  MdPeopleAlt,
  MdBarChart,
  MdSettings,
  MdAdminPanelSettings,
} from 'react-icons/md';

const links = [
  { to: '/admin',          end: true,  icon: MdLibraryMusic,      label: 'Create Album'   },
  { to: '/admin/users',    end: false, icon: MdPeopleAlt,         label: 'Manage Users'   },
  { to: '/admin/stats',    end: false, icon: MdBarChart,          label: 'Analytics'      },
  { to: '/admin/settings', end: false, icon: MdSettings,          label: 'Settings'       },
];

const Adminsidebar = () => {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300'
        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800'
    }`;

  return (
    <aside className="w-64 flex-shrink-0 min-h-[calc(100vh-70px)] bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-800 p-4 transition-colors duration-300">
      
      {/* Admin badge */}
      <div className="flex items-center gap-2 px-4 py-3 mb-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800/40">
        <MdAdminPanelSettings className="text-amber-500 text-xl flex-shrink-0" />
        <div>
          <p className="text-xs font-bold text-amber-700 dark:text-amber-400 leading-none">Admin Panel</p>
          <p className="text-[10px] text-amber-500 dark:text-amber-500 mt-0.5">Full access</p>
        </div>
      </div>

      <p className="px-4 py-2 text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-1">
        Manage
      </p>

      <nav>
        <ul className="flex flex-col gap-1">
          {links.map(({ to, end, icon: Icon, label }) => (
            <li key={to}>
              <NavLink to={to} end={end} className={linkClass}>
                <Icon className="text-lg flex-shrink-0" />
                <span>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Divider + back to site */}
      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-slate-800">
        <NavLink
          to="/"
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
        >
          <span>← Back to site</span>
        </NavLink>
      </div>
    </aside>
  );
};

export default Adminsidebar;