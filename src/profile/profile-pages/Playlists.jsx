import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MdAdd, MdPlayArrow, MdDeleteOutline, MdQueueMusic, MdEdit, MdCheck, MdClose } from 'react-icons/md';
import { useMyGarage } from '../../Routes/GarageContext';
import { getUserPlaylists, createPlaylist, deletePlaylist, renamePlaylist } from '../../utils/playlists';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const Playlists = () => {
  const { authuser, setSongs, setCurrentSongIndex, setIsPlaying } = useMyGarage();
  const navigate = useNavigate();

  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');

  useEffect(() => {
    if (!authuser) return;
    fetchPlaylists();
  }, [authuser]);

  const fetchPlaylists = async () => {
    try {
      setLoading(true);
      const data = await getUserPlaylists(authuser.uid);
      setPlaylists(data);
    } catch {
      toast.error('Failed to load playlists');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!newName.trim()) return;
    try {
      const id = await createPlaylist(authuser.uid, newName.trim());
      setPlaylists((prev) => [...prev, { id, name: newName.trim(), songs: [], uid: authuser.uid }]);
      setNewName('');
      setCreating(false);
      toast.success('Playlist created!');
    } catch {
      toast.error('Failed to create playlist');
    }
  };

  const handleDelete = async (playlist) => {
    try {
      await deletePlaylist(playlist.id);
      setPlaylists((prev) => prev.filter((p) => p.id !== playlist.id));
      toast.success('Playlist deleted');
    } catch {
      toast.error('Failed to delete playlist');
    }
  };

  const handleRename = async (playlist) => {
    if (!editingName.trim() || editingName === playlist.name) {
      setEditingId(null);
      return;
    }
    try {
      await renamePlaylist(playlist.id, editingName.trim());
      setPlaylists((prev) =>
        prev.map((p) => p.id === playlist.id ? { ...p, name: editingName.trim() } : p)
      );
      setEditingId(null);
      toast.success('Playlist renamed');
    } catch {
      toast.error('Failed to rename');
    }
  };

  const handlePlayAll = (playlist) => {
    if (!playlist.songs.length) {
      toast.error('No songs in this playlist');
      return;
    }
    setSongs(playlist.songs);
    setCurrentSongIndex(0);
    setIsPlaying(true);
    toast.success(`Playing ${playlist.name}`);
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
            <MdQueueMusic className="text-violet-500 text-2xl" /> My Playlists
          </h1>
          <p className="text-sm text-gray-400 mt-1">{playlists.length} playlist{playlists.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => setCreating(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold rounded-xl transition-colors shadow-md shadow-violet-500/20"
        >
          <MdAdd className="text-lg" /> New Playlist
        </button>
      </div>

      {/* Create input */}
      <AnimatePresence>
        {creating && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex gap-2 mb-6"
          >
            <input
              autoFocus
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleCreate(); if (e.key === 'Escape') setCreating(false); }}
              placeholder="Playlist name..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-violet-500"
            />
            <button onClick={handleCreate} className="px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-bold transition-colors">
              Create
            </button>
            <button onClick={() => setCreating(false)} className="px-3 py-2.5 border border-gray-200 dark:border-slate-700 rounded-xl text-sm transition-colors hover:bg-gray-50 dark:hover:bg-slate-800">
              <MdClose />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state */}
      {!loading && playlists.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <MdQueueMusic className="text-6xl text-gray-200 dark:text-gray-700 mb-4" />
          <h3 className="text-lg font-bold text-gray-500 dark:text-gray-400 mb-1">No playlists yet</h3>
          <p className="text-sm text-gray-400">Click "New Playlist" to get started</p>
        </div>
      )}

      {/* Playlist list */}
      <AnimatePresence>
        {playlists.map((playlist, index) => (
          <motion.div
            key={playlist.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2, delay: index * 0.04 }}
            className="flex items-center gap-4 p-4 rounded-2xl hover:bg-gray-50 dark:hover:bg-slate-800/60 group transition-colors cursor-pointer"
            onClick={() => navigate(`/userprofile/playlists/${playlist.id}`, { state: playlist })}
          >
            <div className="w-14 h-14 rounded-xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center flex-shrink-0">
              <MdQueueMusic className="text-violet-500 text-2xl" />
            </div>

            <div className="flex-1 min-w-0">
              {editingId === playlist.id ? (
                <input
                  autoFocus
                  type="text"
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  onKeyDown={(e) => {
                    e.stopPropagation();
                    if (e.key === 'Enter') handleRename(playlist);
                    if (e.key === 'Escape') setEditingId(null);
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full px-2 py-1 rounded-lg border border-violet-400 bg-white dark:bg-slate-800 text-sm text-gray-900 dark:text-white outline-none"
                />
              ) : (
                <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{playlist.name}</p>
              )}
              <p className="text-xs text-gray-400 mt-0.5">
                {playlist.songs?.length || 0} song{playlist.songs?.length !== 1 ? 's' : ''}
              </p>
            </div>

            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
              {editingId === playlist.id ? (
                <button onClick={() => handleRename(playlist)} className="p-2 text-green-500 hover:text-green-600 transition-colors">
                  <MdCheck className="text-lg" />
                </button>
              ) : (
                <button onClick={() => { setEditingId(playlist.id); setEditingName(playlist.name); }} className="p-2 text-gray-400 hover:text-violet-500 transition-colors">
                  <MdEdit className="text-lg" />
                </button>
              )}
              <button onClick={() => handlePlayAll(playlist)} className="p-2 text-gray-400 hover:text-violet-500 transition-colors">
                <MdPlayArrow className="text-lg" />
              </button>
              <button onClick={() => handleDelete(playlist)} className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                <MdDeleteOutline className="text-lg" />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default Playlists;