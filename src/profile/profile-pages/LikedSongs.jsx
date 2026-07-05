import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MdFavorite, MdPlayArrow, MdDeleteOutline, MdMusicOff } from 'react-icons/md';
import { getLikedSongs, toggleLikedSong } from '../../utils/likedSongs';
import { useMyGarage } from '../../Routes/GarageContext';
import toast from 'react-hot-toast';

const LikedSongs = () => {
  const [liked, setLiked] = useState([]);
  const { setSongs, setCurrentSongIndex, setIsPlaying } = useMyGarage();

  useEffect(() => {
    setLiked(getLikedSongs());
  }, []);

  const handlePlay = (song, index) => {
    setSongs(liked);
    setCurrentSongIndex(index);
    setIsPlaying(true);
  };

  const handleRemove = (song) => {
    toggleLikedSong(song);
    setLiked((prev) => prev.filter((s) => s.songtitle !== song.songtitle));
    toast.success('Removed from liked songs');
  };

  const handlePlayAll = () => {
    if (!liked.length) return;
    setSongs(liked);
    setCurrentSongIndex(0);
    setIsPlaying(true);
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
            <MdFavorite className="text-red-500 text-2xl" /> Liked Songs
          </h1>
          <p className="text-sm text-gray-400 mt-1">{liked.length} song{liked.length !== 1 ? 's' : ''}</p>
        </div>
        {liked.length > 0 && (
          <button
            onClick={handlePlayAll}
            className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold rounded-xl transition-colors shadow-md shadow-violet-500/20"
          >
            <MdPlayArrow className="text-lg" /> Play All
          </button>
        )}
      </div>

      {/* Empty state */}
      {liked.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <MdMusicOff className="text-6xl text-gray-200 dark:text-gray-700 mb-4" />
          <h3 className="text-lg font-bold text-gray-500 dark:text-gray-400 mb-1">No liked songs yet</h3>
          <p className="text-sm text-gray-400">Hit the ♥ button on any song while it's playing</p>
        </div>
      )}

      {/* Song list */}
      <AnimatePresence>
        {liked.map((song, index) => (
          <motion.div
            key={song.songtitle}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2, delay: index * 0.04 }}
            className="flex items-center gap-4 p-3 rounded-2xl hover:bg-gray-50 dark:hover:bg-slate-800/60 group transition-colors"
          >
            {/* Thumbnail */}
            <div className="relative flex-shrink-0">
              <img
                src={song.songThumbnail}
                alt={song.songtitle}
                className="w-12 h-12 rounded-xl object-cover shadow"
              />
              <button
                onClick={() => handlePlay(song, index)}
                className="absolute inset-0 bg-black/40 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MdPlayArrow className="text-white text-xl" />
              </button>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                {song.songtitle}
              </p>
              <p className="text-xs text-gray-400 truncate">{song.songSingers}</p>
            </div>

            {/* Remove */}
            <button
              onClick={() => handleRemove(song)}
              className="p-2 text-gray-300 dark:text-gray-600 hover:text-red-500 dark:hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
              aria-label="Remove from liked"
            >
              <MdDeleteOutline className="text-xl" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default LikedSongs;