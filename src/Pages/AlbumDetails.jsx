import React, { useMemo, useEffect, useState } from "react";
import { useLocation, Navigate, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { MdArrowBack, MdShare, MdPlayArrow, MdPause, MdPlaylistAdd, MdAdd, MdClose } from "react-icons/md";
import { useMyGarage } from "../Routes/GarageContext";
import { addToRecentlyPlayed } from "../utils/recentlyPlayed";
import { shareAlbum, shareSong } from "../utils/share";
import { getUserPlaylists, createPlaylist, addSongToPlaylist } from "../utils/playlists";
import toast from "react-hot-toast";

const AlbumDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const albumData = location.state;

  const {
    setSongs,
    setCurrentSongIndex,
    setIsPlaying,
    currentSongIndex,
    isPlaying,
    authuser,
  } = useMyGarage();

  const [sharingIndex, setSharingIndex] = useState(null);
  const [playlistModal, setPlaylistModal] = useState(null); // song being added
  const [playlists, setPlaylists] = useState([]);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [creatingNew, setCreatingNew] = useState(false);

  useEffect(() => {
    if (albumData) addToRecentlyPlayed(albumData);
  }, [albumData?.albumTitle]);

  const songs = useMemo(() => {
    if (!albumData) return [];
    if (albumData.Songs && Array.isArray(albumData.Songs)) return albumData.Songs;
    if (albumData.songs && Array.isArray(albumData.songs)) return albumData.songs;
    return [];
  }, [albumData]);

  if (!albumData) return <Navigate to="/" replace />;

  const handleSongClick = (index) => {
    if (!authuser) { toast.error("Please login to play songs"); navigate("/login"); return; }
    setSongs(songs);
    setCurrentSongIndex(index);
    setIsPlaying(true);
  };

  const handlePlayAll = () => {
    if (!authuser) { toast.error("Please login to play songs"); navigate("/login"); return; }
    handleSongClick(0);
  };

  const handleShareAlbum = async () => {
    const result = await shareAlbum(albumData);
    if (result === 'copied') toast.success('🔗 Link copied to clipboard!');
    else if (result === 'shared') toast.success('✅ Shared successfully!');
  };

  const handleShareSong = async (e, song, index) => {
    e.stopPropagation();
    setSharingIndex(index);
    const result = await shareSong(song, albumData.albumTitle);
    if (result === 'copied') toast.success('🔗 Song link copied!');
    else if (result === 'shared') toast.success('✅ Shared successfully!');
    setSharingIndex(null);
  };

  const openPlaylistModal = async (e, song) => {
    e.stopPropagation();
    if (!authuser) { toast.error("Please login to add to playlist"); navigate("/login"); return; }
    const data = await getUserPlaylists(authuser.uid);
    setPlaylists(data);
    setPlaylistModal(song);
    setCreatingNew(false);
    setNewPlaylistName('');
  };

  const handleAddToPlaylist = async (playlist) => {
    const result = await addSongToPlaylist(playlist.id, playlistModal, playlist.songs);
    if (result === 'exists') toast.error('Song already in playlist');
    else toast.success(`Added to "${playlist.name}"`);
    setPlaylistModal(null);
  };

  const handleCreateAndAdd = async () => {
    if (!newPlaylistName.trim()) return;
    const id = await createPlaylist(authuser.uid, newPlaylistName.trim());
    await addSongToPlaylist(id, playlistModal, []);
    toast.success(`Added to new playlist "${newPlaylistName.trim()}"`);
    setPlaylistModal(null);
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full pt-10 mb-[120px] text-gray-900 dark:text-white transition-colors duration-300"
    >
      {/* Back button */}
      <div className="w-[90%] mx-auto mb-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
        >
          <MdArrowBack className="text-lg" /> Back
        </button>
      </div>

      {/* Album Header */}
      <div className="w-[90%] mx-auto flex flex-col md:flex-row bg-white dark:bg-gray-900 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-800">
        <img
          src={albumData.Thumbnail}
          className="w-full md:w-[300px] h-[300px] object-cover rounded-lg"
          alt={albumData.albumTitle}
        />
        <div className="mt-6 md:mt-0 md:ml-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-violet-500 mb-2">Album</p>
            <h1 className="text-4xl font-extrabold">{albumData.albumTitle}</h1>
            <p className="mt-4 text-gray-600 dark:text-gray-300">{albumData.albumdescription}</p>
            <div className="flex gap-2 mt-4 flex-wrap">
              {albumData.albumlang && (
                <span className="px-3 py-1 bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 rounded-full text-xs font-medium">
                  {albumData.albumlang}
                </span>
              )}
              {albumData.albumdate && (
                <span className="px-3 py-1 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 rounded-full text-xs font-medium">
                  {albumData.albumdate}
                </span>
              )}
              <span className="px-3 py-1 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 rounded-full text-xs font-medium">
                {songs.length} tracks
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3 mt-6">
            <button
              onClick={handlePlayAll}
              className="flex items-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl transition-colors shadow-md shadow-violet-500/20"
            >
              <MdPlayArrow className="text-xl" /> Play All
            </button>
            <button
              onClick={handleShareAlbum}
              className="flex items-center gap-2 px-5 py-3 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 rounded-xl text-sm font-medium transition-colors"
            >
              <MdShare className="text-lg" /> Share
            </button>
          </div>
        </div>
      </div>

      {/* Songs Table */}
      <div className="w-[90%] mx-auto mt-10">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-gray-500 border-b border-gray-200 dark:border-gray-800 uppercase text-sm">
              <th className="py-4 w-16 text-center">#</th>
              <th className="py-4">Title</th>
              <th className="py-4 hidden sm:table-cell">Artist</th>
              <th className="py-4 text-right pr-6">Time</th>
              <th className="py-4 w-20" />
            </tr>
          </thead>
          <tbody>
            {songs.map((song, index) => (
              <tr
                key={index}
                onClick={() => handleSongClick(index)}
                className={`cursor-pointer border-b border-gray-50 dark:border-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group ${
                  currentSongIndex === index ? 'bg-violet-50 dark:bg-violet-900/30' : ''
                }`}
              >
                <td className="py-4 text-center text-gray-400">
                  {currentSongIndex === index && isPlaying ? (
                    <span className="text-violet-600 dark:text-violet-400">
                      <MdPause className="inline text-lg" />
                    </span>
                  ) : (
                    <span className="group-hover:hidden">{index + 1}</span>
                  )}
                  {currentSongIndex !== index && (
                    <MdPlayArrow className="hidden group-hover:inline text-lg text-violet-500" />
                  )}
                </td>
                <td className="py-4 font-medium">{song.songtitle}</td>
                <td className="py-4 text-gray-500 hidden sm:table-cell">{song.songSingers}</td>
                <td className="py-4 text-right pr-2 text-gray-500">{song.duration}</td>
                <td className="py-4 pr-2">
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                    {/* Add to playlist */}
                    <button
                      onClick={(e) => openPlaylistModal(e, song)}
                      className="p-1.5 rounded-lg text-gray-300 dark:text-gray-600 hover:text-violet-500 dark:hover:text-violet-400 transition-colors"
                      aria-label="Add to playlist"
                    >
                      <MdPlaylistAdd className="text-lg" />
                    </button>
                    {/* Share */}
                    <button
                      onClick={(e) => handleShareSong(e, song, index)}
                      className="p-1.5 rounded-lg text-gray-300 dark:text-gray-600 hover:text-violet-500 dark:hover:text-violet-400 transition-colors"
                      aria-label="Share song"
                    >
                      <MdShare className={`text-lg ${sharingIndex === index ? 'animate-pulse text-violet-500' : ''}`} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add to Playlist Modal */}
      <AnimatePresence>
        {playlistModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/50 flex items-center justify-center px-4"
            onClick={() => setPlaylistModal(null)}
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
                <button onClick={() => setPlaylistModal(null)} className="text-gray-400 hover:text-gray-600">
                  <MdClose />
                </button>
              </div>

              <p className="text-xs text-gray-400 mb-4 truncate">"{playlistModal.songtitle}"</p>

              {/* Existing playlists */}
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

              {/* Create new playlist */}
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
                  <button onClick={handleCreateAndAdd} className="px-3 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-bold">
                    Add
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
    </motion.section>
  );
};

export default AlbumDetails;