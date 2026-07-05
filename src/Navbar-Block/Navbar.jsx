import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from './Logo';
import Menu from './Menu';
import MobileDrawer from './MobileDrawer';
import {
  MdDarkMode, MdLightMode, MdSearch,
  MdMic, MdMicOff, MdClose, MdMenu,
} from 'react-icons/md';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const navigate = useNavigate();

  const [isDark, setIsDark] = useState(
    () => document.documentElement.classList.contains('dark')
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);

  const recognitionRef = useRef(null);
  const searchTimeout = useRef(null);

  const toggleTheme = () => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setIsDark(false);
    } else {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setIsDark(true);
    }
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      navigate(val.trim() ? `/?q=${encodeURIComponent(val.trim())}` : '/');
    }, 300);
  };

  const clearSearch = () => {
    setSearchQuery('');
    navigate('/');
    setShowMobileSearch(false);
  };

  const toggleMic = useCallback(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Voice search is not supported in your browser. Try Chrome or Edge.');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart  = () => setIsListening(true);
    recognition.onend    = () => setIsListening(false);
    recognition.onerror  = () => setIsListening(false);
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setSearchQuery(transcript);
      navigate(`/?q=${encodeURIComponent(transcript)}`);
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [isListening, navigate]);

  useEffect(() => {
    return () => {
      clearTimeout(searchTimeout.current);
      recognitionRef.current?.abort();
    };
  }, []);

  return (
    <>
      <nav className="fixed top-0 left-0 w-full glass border-b border-gray-200/60 dark:border-slate-800/60 z-50">
        <div className="h-[70px] max-w-[1400px] mx-auto px-4 sm:px-6 flex items-center gap-3 justify-between">

          {/* ── Left: Hamburger (mobile) + Logo ──────────────────── */}
          <div className="flex items-center gap-2">
            {/* Hamburger — only on mobile */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setDrawerOpen(true)}
              className="md:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-600 dark:text-gray-300 transition-colors"
              aria-label="Open menu"
            >
              <MdMenu className="text-2xl" />
            </motion.button>
            <Logo />
          </div>

          {/* ── Center: Search bar (desktop only) ────────────────── */}
          <div className="hidden md:block flex-1 max-w-sm">
            <div className="relative flex items-center">
              <MdSearch className="absolute left-3.5 text-gray-400 text-xl pointer-events-none" />
              <input
                type="text"
                placeholder="Search albums, artists..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-gray-100 dark:bg-slate-800 border border-transparent focus:border-violet-400 dark:focus:border-violet-600 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={clearSearch}
                  aria-label="Clear search"
                  className="absolute right-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                >
                  <MdClose className="text-lg" />
                </button>
              )}
            </div>
          </div>

          {/* ── Right: Controls ───────────────────────────────────── */}
          <div className="flex items-center gap-1 sm:gap-2">

            {/* Search icon — mobile only, toggles search bar */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowMobileSearch((p) => !p)}
              className="md:hidden p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-500 dark:text-gray-400 transition-colors"
              aria-label="Search"
            >
              <MdSearch className="text-xl" />
            </motion.button>

            {/* Mic */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleMic}
              aria-label={isListening ? 'Stop listening' : 'Voice search'}
              className={`p-2 rounded-full transition-colors ${
                isListening
                  ? 'bg-red-100 dark:bg-red-900/40 text-red-500 animate-pulse'
                  : 'hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-500 dark:text-gray-400'
              }`}
            >
              {isListening
                ? <MdMicOff className="text-xl" />
                : <MdMic className="text-xl" />}
            </motion.button>

            {/* Dark / light toggle */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 text-violet-600 dark:text-violet-400 transition-colors"
            >
              {isDark
                ? <MdLightMode className="text-xl" />
                : <MdDarkMode className="text-xl" />}
            </motion.button>

            {/* Auth menu — hidden on mobile (lives in drawer instead) */}
            <div className="hidden md:flex">
              <Menu />
            </div>
          </div>
        </div>

        {/* ── Mobile search bar — slides down when toggled ─────────── */}
        <AnimatePresence>
          {showMobileSearch && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden overflow-hidden border-t border-gray-100 dark:border-slate-800"
            >
              <div className="px-4 py-3 relative">
                <MdSearch className="absolute left-7 top-1/2 -translate-y-1/2 text-gray-400 text-xl pointer-events-none" />
                <input
                  autoFocus
                  type="text"
                  placeholder="Search albums, artists..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-gray-100 dark:bg-slate-800 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={clearSearch}
                    className="absolute right-7 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                  >
                    <MdClose className="text-lg" />
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* ── Mobile Drawer ─────────────────────────────────────────── */}
      <MobileDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
      />
    </>
  );
};

export default Navbar;