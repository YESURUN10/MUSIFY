import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MdPlayArrow, MdPause, MdSkipNext, MdSkipPrevious,
  MdVolumeUp, MdVolumeOff, MdRepeat, MdRepeatOne,
  MdForward10, MdReplay10, MdShuffle,
  MdFavorite, MdFavoriteBorder, MdPlaylistAdd, MdAdd, MdClose,
} from 'react-icons/md';
import { useMyGarage } from '../Routes/GarageContext';
import { toggleLikedSong, isSongLiked } from '../utils/likedSongs';
import { getUserPlaylists, createPlaylist, addSongToPlaylist } from '../utils/playlists';
import toast from 'react-hot-toast';

const CustomAudioPlayer = ({
  songs = [],
  currentSongIndex = 0,
  isPlaying = false,
  onPlayPauseChange,
  songUrlKey = 'url',
  songNameKey = 'songtitle',
  songThumbnailKey = 'songThumbnail',
  songSingerKey = 'songSingers',
}) => {
  const { goToNext, goToPrev, isShuffled, setIsShuffled, authuser } = useMyGarage();

  const audioRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState('0:00');
  const [duration, setDuration] = useState('0:00');
  const [isLooping, setIsLooping] = useState(false);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [liked, setLiked] = useState(false);

  const [playlistModal, setPlaylistModal] = useState(false);
  const [playlists, setPlaylists] = useState([]);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [creatingNew, setCreatingNew] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const currentSong = songs[currentSongIndex];

  const formatTime = (time) => {
    if (!isFinite(time) || isNaN(time)) return '0:00';
    const m = Math.floor(time / 60);
    const s = Math.floor(time % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  useEffect(() => {
    if (currentSong) setLiked(isSongLiked(currentSong));
  }, [currentSongIndex]);

  useEffect(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.play().catch(() => {});
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying, currentSongIndex]);

  useEffect(() => {
    if (!('mediaSession' in navigator) || !currentSong) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentSong[songNameKey] || '',
        artist: currentSong[songSingerKey] || '',
        artwork: [{ src: currentSong[songThumbnailKey] || '', sizes: '512x512', type: 'image/png' }],
      });
      navigator.mediaSession.setActionHandler('play',          () => onPlayPauseChange(true));
      navigator.mediaSession.setActionHandler('pause',         () => onPlayPauseChange(false));
      navigator.mediaSession.setActionHandler('nexttrack',     () => goToNext());
      navigator.mediaSession.setActionHandler('previoustrack', () => goToPrev());
    } catch (e) {}
    return () => {
      ['play', 'pause', 'nexttrack', 'previoustrack'].forEach((a) => {
        try { navigator.mediaSession.setActionHandler(a, null); } catch {}
      });
    };
  }, [currentSong, goToNext, goToPrev, onPlayPauseChange, songNameKey, songSingerKey, songThumbnailKey]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = e.target.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) return;
      switch (e.code) {
        case 'Space': e.preventDefault(); onPlayPauseChange(!isPlaying); break;
        case 'ArrowRight':
          if (e.shiftKey) { e.preventDefault(); goToNext(); }
          else { if (audioRef.current) audioRef.current.currentTime += 10; }
          break;
        case 'ArrowLeft':
          if (e.shiftKey) { e.preventDefault(); goToPrev(); }
          else { if (audioRef.current) audioRef.current.currentTime -= 10; }
          break;
        case 'ArrowUp':
          e.preventDefault();
          if (audioRef.current) {
            const newVol = Math.min(1, (audioRef.current.volume || 0) + 0.1);
            audioRef.current.volume = newVol; setVolume(newVol); setIsMuted(false);
          }
          break;
        case 'ArrowDown':
          e.preventDefault();
          if (audioRef.current) {
            const newVol = Math.max(0, (audioRef.current.volume || 0) - 0.1);
            audioRef.current.volume = newVol; setVolume(newVol); setIsMuted(newVol === 0);
          }
          break;
        case 'KeyM': toggleMute(); break;
        case 'KeyS': setIsShuffled((prev) => !prev); break;
        case 'KeyL': setIsLooping((prev) => !prev); break;
        default: break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, onPlayPauseChange, goToNext, goToPrev, setIsShuffled]);

  const handleProgressClick = useCallback((e) => {
    if (!audioRef.current?.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    audioRef.current.currentTime = ((e.clientX - rect.left) / rect.width) * audioRef.current.duration;
  }, []);

  const handleVolumeChange = (e) => {
    const val = parseFloat(e.target.value);
    setVolume(val); setIsMuted(val === 0);
    if (audioRef.current) audioRef.current.volume = val;
  };

  const toggleMute = useCallback(() => {
    if (!audioRef.current) return;
    const muted = !isMuted;
    setIsMuted(muted);
    audioRef.current.volume = muted ? 0 : volume;
  }, [isMuted, volume]);

  const handleLike = () => {
    if (!authuser) { toast.error('Please login to like songs'); return; }
    const nowLiked = toggleLikedSong(currentSong);
    setLiked(nowLiked);
    toast.success(nowLiked ? '♥ Added to liked songs' : 'Removed from liked songs');
  };

  const handleOpenPlaylistModal = async () => {
    if (!authuser) { toast.error('Please login to add to playlist'); return; }
    const data = await getUserPlaylists(authuser.uid);
    setPlaylists(data);
    setPlaylistModal(true);
    setCreatingNew(false);
    setNewPlaylistName('');
  };

  const handleAddToPlaylist = async (playlist) => {
    const result = await addSongToPlaylist(playlist.id, currentSong, playlist.songs);
    if (result === 'exists') toast.error('Song already in playlist');
    else toast.success(`Added to "${playlist.name}"`);
    setPlaylistModal(false);
  };

  const handleCreateAndAdd = async () => {
    if (!newPlaylistName.trim() || submitting) return;
    try {
      setSubmitting(true);
      const id = await createPlaylist(authuser.uid, newPlaylistName.trim());
      await addSongToPlaylist(id, currentSong, []);
      toast.success(`Added to new playlist "${newPlaylistName.trim()}"`);
      setPlaylistModal(false);
    } catch {
      toast.error('Failed to create playlist');
    } finally {
      setSubmitting(false);
    }
  };

  if (!currentSong) return null;

  return (
    <>
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="fixed bottom-0 left-0 w-full h-[110px] bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-gray-200 dark:border-white/10 flex flex-col items-center justify-center px-4 md:px-8 z-[100] shadow-2xl"
      >
        <audio
          ref={audioRef}
          key={currentSong[songUrlKey]}
          src={currentSong[songUrlKey]}
          loop={isLooping}
          onTimeUpdate={() => {
            const cur = audioRef.current?.currentTime ?? 0;
            const dur = audioRef.current?.duration ?? 0;
            setProgress(dur ? (cur / dur) * 100 : 0);
            setCurrentTime(formatTime(cur));
          }}
          onLoadedMetadata={() => setDuration(formatTime(audioRef.current.duration))}
          onEnded={() => { if (!isLooping) goToNext(); }}
        />

        {/* Progress bar */}
        <div
          className="w-full absolute top-0 left-0 h-1 bg-gray-200 dark:bg-gray-800 cursor-pointer group"
          onClick={handleProgressClick}
        >
          <div
            className="h-full bg-violet-600 relative transition-all duration-75 ease-linear"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-violet-600 rounded-full scale-0 group-hover:scale-100 transition-transform shadow border-2 border-white" />
          </div>
        </div>

        {/* Player UI */}
        <div className="w-full flex items-center justify-between mt-1">

          {/* Song info + Like + Playlist */}
          <div className="flex items-center gap-3 min-w-0 w-1/4">
            <img
              src={currentSong[songThumbnailKey]}
              className="w-12 h-12 rounded-lg object-cover shadow-md flex-shrink-0"
              alt=""
            />
            <div className="min-w-0 hidden sm:block">
              <div className="flex items-center gap-1.5">
                {/* Animated Equalizer Bars */}
                {isPlaying && (
                  <div className="flex items-end gap-[2px] h-3.5 flex-shrink-0">
                    <span className="w-[3px] bg-violet-500 rounded-full animate-[eqBar1_0.5s_ease-in-out_infinite]" />
                    <span className="w-[3px] bg-violet-400 rounded-full animate-[eqBar2_0.7s_ease-in-out_infinite]" />
                    <span className="w-[3px] bg-violet-500 rounded-full animate-[eqBar3_0.6s_ease-in-out_infinite]" />
                  </div>
                )}
                <h3 className="font-bold text-gray-900 dark:text-white truncate text-sm">
                  {currentSong[songNameKey]}
                </h3>
              </div>
              <p className="text-xs text-gray-400 truncate">{currentSong[songSingerKey]}</p>
            </div>

            <button
              onClick={handleLike}
              aria-label={liked ? 'Unlike' : 'Like'}
              className="ml-2 flex-shrink-0 transition-transform active:scale-125"
            >
              {liked
                ? <MdFavorite className="text-red-500 text-xl" />
                : <MdFavoriteBorder className="text-gray-400 hover:text-red-400 text-xl transition-colors" />}
            </button>

            <button
              onClick={handleOpenPlaylistModal}
              aria-label="Add to playlist"
              className="flex-shrink-0 hidden sm:block"
            >
              <MdPlaylistAdd className="text-gray-400 hover:text-violet-500 text-xl transition-colors" />
            </button>
          </div>

          {/* Controls */}
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-3 md:gap-4">
              <button
                onClick={() => setIsShuffled(!isShuffled)}
                className={`text-lg transition-colors ${isShuffled ? 'text-violet-600 dark:text-violet-400' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
              >
                <MdShuffle />
              </button>
              <button
                onClick={() => { if (audioRef.current) audioRef.current.currentTime -= 10; }}
                className="text-xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
              >
                <MdReplay10 />
              </button>
              <motion.button
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={goToPrev}
                className="text-2xl text-gray-500 dark:text-gray-300 hover:text-violet-600 transition-colors"
              >
                <MdSkipPrevious />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={() => onPlayPauseChange(!isPlaying)}
                className="w-11 h-11 bg-violet-600 hover:bg-violet-700 rounded-full flex items-center justify-center text-white shadow-lg shadow-violet-500/30"
              >
                {isPlaying ? <MdPause size={24} /> : <MdPlayArrow size={24} />}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={goToNext}
                className="text-2xl text-gray-500 dark:text-gray-300 hover:text-violet-600 transition-colors"
              >
                <MdSkipNext />
              </motion.button>
              <button
                onClick={() => { if (audioRef.current) audioRef.current.currentTime += 10; }}
                className="text-xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
              >
                <MdForward10 />
              </button>
              <button
                onClick={() => setIsLooping(!isLooping)}
                className={`text-lg transition-colors ${isLooping ? 'text-violet-600 dark:text-violet-400' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
              >
                {isLooping ? <MdRepeatOne /> : <MdRepeat />}
              </button>
            </div>
            <span className="text-[10px] font-mono text-gray-400 tabular-nums">
              {currentTime} / {duration}
            </span>
          </div>

          {/* Volume + Shortcut hint */}
          <div className="hidden md:flex items-center justify-end gap-2 w-1/4">
            <button onClick={toggleMute} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
              {isMuted || volume === 0 ? <MdVolumeOff className="text-lg" /> : <MdVolumeUp className="text-lg" />}
            </button>
            <input
              type="range" min="0" max="1" step="0.01"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="w-24 accent-violet-600 h-1 rounded-full cursor-pointer"
            />
            <div className="ml-2 px-2 py-1 bg-gray-100 dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 group relative cursor-help">
              <span className="text-[9px] font-bold text-gray-400 dark:text-gray-500 tracking-wider">⌨</span>
              <div className="absolute bottom-full right-0 mb-2 w-52 p-3 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-gray-200 dark:border-slate-700 hidden group-hover:block z-50">
                <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider">Keyboard Shortcuts</p>
                <div className="space-y-1.5 text-[10px] text-gray-600 dark:text-gray-300">
                  <div className="flex justify-between"><span>Play / Pause</span><kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-slate-700 rounded text-[9px] font-mono">Space</kbd></div>
                  <div className="flex justify-between"><span>Next / Prev</span><kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-slate-700 rounded text-[9px] font-mono">Shift+→/←</kbd></div>
                  <div className="flex justify-between"><span>Seek ±10s</span><kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-slate-700 rounded text-[9px] font-mono">→ / ←</kbd></div>
                  <div className="flex justify-between"><span>Volume</span><kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-slate-700 rounded text-[9px] font-mono">↑ / ↓</kbd></div>
                  <div className="flex justify-between"><span>Mute</span><kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-slate-700 rounded text-[9px] font-mono">M</kbd></div>
                  <div className="flex justify-between"><span>Shuffle</span><kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-slate-700 rounded text-[9px] font-mono">S</kbd></div>
                  <div className="flex justify-between"><span>Loop</span><kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-slate-700 rounded text-[9px] font-mono">L</kbd></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Add to Playlist Modal */}
      <AnimatePresence>
        {playlistModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/50 flex items-center justify-center px-4"
            onClick={() => setPlaylistModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-slate-900 rounded-2xl p-6 w-full max-w-sm shadow-2xl border border-gray-100 dark:border-slate-800"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-extrabold text-gray-900 dark:text-white">Add to Playlist</h3>
                <button onClick={() => setPlaylistModal(false)} className="text-gray-400 hover:text-gray-600">
                  <MdClose />
                </button>
              </div>

              <p className="text-xs text-gray-400 mb-4 truncate">"{currentSong[songNameKey]}"</p>

              <div className="space-y-2 max-h-48 overflow-y-auto mb-4">
                {playlists.length === 0 && !creatingNew && (
                  <p className="text-sm text-gray-400 text-center py-4">No playlists yet</p>
                )}
                {playlists.map((pl) => (
                  <button
                    key={pl.id}
                    onClick={() => handleAddToPlaylist(pl)}
                    className="w-full text-left px-4 py-3 rounded-xl hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-colors text-sm font-medium text-gray-800 dark:text-gray-200"
                  >
                    {pl.name}
                    <span className="text-xs text-gray-400 ml-2">{pl.songs?.length || 0} songs</span>
                  </button>
                ))}
              </div>

              {creatingNew ? (
                <div className="flex gap-2">
                  <input
                    autoFocus
                    type="text"
                    value={newPlaylistName}
                    onChange={(e) => setNewPlaylistName(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleCreateAndAdd(); }}
                    placeholder="Playlist name..."
                    className="flex-1 px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-violet-500"
                  />
                  <button
                    onClick={handleCreateAndAdd}
                    disabled={submitting}
                    className="px-3 py-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white rounded-xl text-sm font-bold"
                  >
                    {submitting ? '...' : 'Add'}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setCreatingNew(true)}
                  className="w-full flex items-center gap-2 px-4 py-3 rounded-xl border-2 border-dashed border-gray-200 dark:border-slate-700 hover:border-violet-400 text-sm text-gray-500 dark:text-gray-400 hover:text-violet-500 transition-colors"
                >
                  <MdAdd /> New Playlist
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default CustomAudioPlayer;