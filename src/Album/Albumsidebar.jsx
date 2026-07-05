import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { MdHome, MdLibraryMusic, MdQueueMusic, MdAdd, MdFavorite } from 'react-icons/md';
import { useMyGarage } from '../Routes/GarageContext';
import { getUserPlaylists, createPlaylist } from '../utils/playlists';
import toast from 'react-hot-toast';

const AlbumSidebar = ({ className = '' }) => {
  const { authuser, setSongs, setCurrentSongIndex, setIsPlaying } = useMyGarage();
  const navigate = useNavigate();

  const [playlists, setPlaylists] = useState([]);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authuser) { setPlaylists([]); return; }
    getUserPlaylists(authuser.uid).then(setPlaylists).catch(() => {});
  }, [authuser]);

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300'
        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800'
    }`;

  const handleCreate = async () => {
    if (!newName.trim() || submitting) return;
    try {
      setSubmitting(true);
      const id = await createPlaylist(authuser.uid, newName.trim());
      const newPlaylist = { id, name: newName.trim(), songs: [], uid: authuser.uid };
      setPlaylists((prev) => [...prev, newPlaylist]);
      setNewName('');
      setCreating(false);
      toast.success('Playlist created!');
      navigate(`/userprofile/playlists/${id}`, { state: newPlaylist });
    } catch {
      toast.error('Failed to create playlist');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePlaylistClick = (playlist) => {
    navigate(`/userprofile/playlists/${playlist.id}`, { state: playlist });
  };

  const handlePlayPlaylist = (e, playlist) => {
    e.stopPropagation();
    if (!playlist.songs?.length) { toast.error('No songs in playlist'); return; }
    setSongs(playlist.songs);
    setCurrentSongIndex(0);
    setIsPlaying(true);
  };

  return (
    <aside className={className}>

      {/* ── Library ─────────────────────────────── */}
      <p className="px-4 pt-4 pb-2 text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">
        Library
      </p>
      <nav>
        <ul className="flex flex-col gap-1">
          <li>
            <NavLink to="/" end className={linkClass}>
              <MdHome className="text-xl flex-shrink-0" />
              <span>Albums</span>
            </NavLink>
          </li>
          {authuser && (
            <li>
              <NavLink to="/userprofile/liked" className={linkClass}>
                <MdFavorite className="text-xl flex-shrink-0 text-red-400" />
                <span>Liked Songs</span>
              </NavLink>
            </li>
          )}
          <li>
            <NavLink to="/userprofile" className={linkClass}>
              <MdLibraryMusic className="text-xl flex-shrink-0" />
              <span>Profile</span>
            </NavLink>
          </li>
        </ul>
      </nav>

      {/* ── Playlists ────────────────────────────── */}
      {authuser && (
        <>
          <div className="flex items-center justify-between px-4 pt-6 pb-2">
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">
              Playlists
            </p>
            <button
              onClick={() => { setCreating(true); setNewName(''); }}
              className="p-1 rounded-lg text-gray-400 hover:text-violet-500 hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-colors"
              aria-label="New playlist"
            >
              <MdAdd className="text-lg" />
            </button>
          </div>

          {/* Inline create input */}
          {creating && (
            <div className="px-3 mb-2">
              <input
                autoFocus
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCreate();
                  if (e.key === 'Escape') setCreating(false);
                }}
                placeholder="Playlist name..."
                className="w-full px-3 py-2 rounded-xl border border-violet-400 bg-white dark:bg-slate-800 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-violet-500"
              />
              <div className="flex gap-2 mt-1.5">
                <button
                  onClick={handleCreate}
                  disabled={submitting}
                  className="flex-1 py-1.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-colors"
                >
                  {submitting ? 'Creating...' : 'Create'}
                </button>
                <button
                  onClick={() => setCreating(false)}
                  className="flex-1 py-1.5 border border-gray-200 dark:border-slate-700 rounded-lg text-xs text-gray-500 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Playlist list */}
          <ul className="flex flex-col gap-0.5 px-2">
            {playlists.length === 0 && !creating && (
              <li className="px-4 py-2 text-xs text-gray-400 dark:text-gray-600">
                No playlists yet
              </li>
            )}
            {playlists.map((playlist) => (
              <li key={playlist.id}>
                <button
                  onClick={() => handlePlaylistClick(playlist)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-all group"
                >
                  <MdQueueMusic className="text-lg flex-shrink-0 text-violet-400" />
                  <span className="flex-1 text-left truncate">{playlist.name}</span>
                  {/* Play on hover */}
                  <span
                    onClick={(e) => handlePlayPlaylist(e, playlist)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded hover:text-violet-600"
                    title="Play playlist"
                  >
                    ▶
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {/* Not logged in hint */}
      {!authuser && (
        <div className="px-4 pt-6">
          <p className="text-xs text-gray-400 dark:text-gray-600 leading-relaxed">
            <NavLink to="/login" className="text-violet-500 hover:underline font-medium">Login</NavLink> to see your playlists
          </p>
        </div>
      )}
    </aside>
  );
};

export default AlbumSidebar;