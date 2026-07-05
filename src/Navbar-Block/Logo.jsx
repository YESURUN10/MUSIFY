const Logo = () => (
  <div className="flex items-center gap-2.5 select-none">
    <svg width="34" height="34" viewBox="0 0 36 36" fill="none">
      <rect width="36" height="36" rx="10" fill="#7c3aed"/>
      <rect x="7"  y="14" width="3" height="8"  rx="1.5" fill="white" opacity=".6"/>
      <rect x="12" y="10" width="3" height="16" rx="1.5" fill="white"/>
      <rect x="17" y="7"  width="3" height="22" rx="1.5" fill="white"/>
      <rect x="22" y="11" width="3" height="14" rx="1.5" fill="white"/>
      <rect x="27" y="15" width="3" height="7"  rx="1.5" fill="white" opacity=".6"/>
    </svg>
    <span className="text-[22px] font-black tracking-tight leading-none text-gray-900 dark:text-white">
      Musi<span className="text-violet-600 dark:text-violet-400">Fy</span>
    </span>
  </div>
);
export default Logo;