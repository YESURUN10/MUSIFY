import React, { useState, useEffect } from 'react';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MdArrowBack, MdPlayArrow, MdDeleteOutline, MdMusicOff } from 'react-icons/md';
import { useMyGarage } from '../../Routes/GarageContext';
import { getUserPlaylists, removeSongFromPlaylist } from '../../utils/playlists';
import toast from 'react-hot-toast';

const PlaylistDetail = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { authuser, setSongs, setCurrentSongIndex, setIsPlaying } = useMyGarage();

  const [playlist, setPlaylist] = useState(location.state || null);
  const [songs, setSongList] = useState(location.state?.songs || []);

  useEffect(() => {
    if (!playlist && authuser) {
      getUserPlaylists(authuser.uid).then((all) => {
        const found = all.find((p) => p.id === id);
        if (found) { setPlaylist(found); setSongList(found.songs); }
      });
    }
  }, [authuser, id, playlist]);

  const handlePlay = (index) => {
    setSongs(songs);
    setCurrentSongIndex(index);
    setIsPlaying(true);
  };

  const handlePlayAll = () => {
    if (!songs.length) { toast.error('No songs in playlist'); return; }
    setSongs(songs);
    setCurrentSongIndex(0);
    setIsPlaying(true);
  };

  const handleRemove = async (song) => {
    try {
      await removeSongFromPlaylist(id, song, songs);
      setSongList((prev) => prev.filter((s) => s.songtitle !== song.songtitle));
      toast.success('Removed from playlist');
    } catch {
      toast.error('Failed to remove song');
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">

      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors mb-6"
      >
        <MdArrowBack className="text-lg" /> Back to Playlists
      </button>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            {playlist?.name || 'Playlist'}
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            {songs.length} song{songs.length !== 1 ? 's' : ''}
          </p>
        </div>
        {songs.length > 0 && (
          <button
            onClick={handlePlayAll}
            className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold rounded-xl transition-colors shadow-md shadow-violet-500/20"
          >
            <MdPlayArrow className="text-lg" /> Play All
          </button>
        )}
      </div>

      {songs.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <MdMusicOff className="text-6xl text-gray-200 dark:text-gray-700 mb-4" />
          <h3 className="text-lg font-bold text-gray-500 dark:text-gray-400 mb-1">No songs yet</h3>
          <p className="text-sm text-gray-400">Add songs from any album page</p>
        </div>
      )}

      <AnimatePresence>
        {songs.map((song, index) => (
          <motion.div
            key={song.songtitle}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2, delay: index * 0.04 }}
            className="flex items-center gap-4 p-3 rounded-2xl hover:bg-gray-50 dark:hover:bg-slate-800/60 group transition-colors"
          >
            <div className="relative flex-shrink-0">
              <img
                src={song.songThumbnail}
                alt={song.songtitle}
                className="w-12 h-12 rounded-xl object-cover shadow"
              />
              <button
                onClick={() => handlePlay(index)}
                className="absolute inset-0 bg-black/40 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MdPlayArrow className="text-white text-xl" />
              </button>
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{song.songtitle}</p>
              <p className="text-xs text-gray-400 truncate">{song.songSingers}</p>
            </div>

            <button
              onClick={() => handleRemove(song)}
              className="p-2 text-gray-300 dark:text-gray-600 hover:text-red-500 dark:hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
            >
              <MdDeleteOutline className="text-xl" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default PlaylistDetail;