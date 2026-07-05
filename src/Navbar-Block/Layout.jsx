import React, { useState, useRef, useCallback } from 'react';
import { Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MdKeyboardArrowUp } from 'react-icons/md';
import Navbar from './Navbar';
import CustomAudioPlayer from '../Album/CustomAudioPlayer';
import AlbumSidebar from '../Album/Albumsidebar';
import { useMyGarage } from '../Routes/GarageContext';

const Layout = () => {
  const { songs, currentSongIndex, isPlaying, setIsPlaying, setCurrentSongIndex } = useMyGarage();
  const [showScrollTop, setShowScrollTop] = useState(false);
  const mainRef = useRef(null);

  const handleScroll = useCallback((e) => {
    setShowScrollTop(e.target.scrollTop > 400);
  }, []);

  const scrollToTop = () => {
    mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="h-screen flex flex-col bg-white dark:bg-slate-950 text-gray-900 dark:text-white transition-colors duration-300">

      {/* Fixed Top Navbar */}
      <Navbar />

      {/* Middle: Sidebar + Scrollable Content */}
      <div
        className="flex flex-1 overflow-hidden"
        style={{ marginTop: '70px', marginBottom: songs.length > 0 ? '110px' : '0px' }}
      >
        {/* Sidebar — fixed height, never scrolls with page */}
        <AlbumSidebar className="w-64 flex-shrink-0 hidden md:flex flex-col h-full overflow-y-auto bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-r border-gray-200 dark:border-slate-800 p-4 shadow-sm z-40" />

        {/* Main content — scrolls independently */}
        <main ref={mainRef} className="flex-1 overflow-y-auto" onScroll={handleScroll}>
          <Outlet />
        </main>
      </div>

      {/* Scroll-to-top Button */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: 20 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={scrollToTop}
            className="fixed right-6 z-[90] w-11 h-11 bg-violet-600 hover:bg-violet-700 text-white rounded-full flex items-center justify-center shadow-lg shadow-violet-500/30 transition-colors"
            style={{ bottom: songs.length > 0 ? '130px' : '24px' }}
            aria-label="Scroll to top"
          >
            <MdKeyboardArrowUp className="text-2xl" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Fixed Bottom Audio Player */}
      {songs.length > 0 && (
        <CustomAudioPlayer
          songs={songs}
          currentSongIndex={currentSongIndex}
          isPlaying={isPlaying}
          onPlayPauseChange={setIsPlaying}
          onSongChange={setCurrentSongIndex}
          songUrlKey="url"
          songNameKey="songtitle"
          songThumbnailKey="songThumbnail"
          songSingerKey="songSingers"
        />
      )}
    </div>
  );
};

export default Layout;