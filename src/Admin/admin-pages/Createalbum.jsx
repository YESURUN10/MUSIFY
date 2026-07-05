import React, { useState } from 'react';
import { collection, addDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  MdAdd, MdDelete, MdCloudUpload, MdMusicNote, MdLibraryMusic
} from 'react-icons/md';
import { _DB } from '../../Backend/Firebase';

// ── Helpers ────────────────────────────────────────────────────────────────
const uploadToCloudinary = async (file, resourceType = 'image') => {
  const data = new FormData();
  data.append('file', file);
  data.append('upload_preset', 'music_musify');
  data.append('cloud_name', 'dwijlzdy6');

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/dwijlzdy6/${resourceType}/upload`,
    { method: 'POST', body: data }
  );
  if (!res.ok) throw new Error('Cloudinary upload failed');
  const json = await res.json();
  return json.secure_url;
};

const emptySong = () => ({
  id: crypto.randomUUID(),
  songtitle: '',
  songSingers: '',
  duration: '',
  songThumbnailFile: null,
  songThumbnailPreview: null,
  songFile: null,
  songFileName: '',
  uploading: false,
});

const inputClass =
  'w-full bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-400 dark:focus:border-violet-600 transition-all placeholder-gray-400 dark:placeholder-gray-500';
const labelClass = 'block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5';

// ── Component ──────────────────────────────────────────────────────────────
const Createalbum = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [album, setAlbum] = useState({
    albumTitle: '',
    albumdescription: '',
    albumlang: '',
    albumdate: '',
    thumbnailFile: null,
    thumbnailPreview: null,
  });

  const [songs, setSongs] = useState([emptySong()]);

  // ── Album field handlers ─────────────────────────────────────────────────
  const handleAlbumChange = (e) => {
    setAlbum((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Select a valid image.'); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB.'); return; }
    setAlbum((prev) => ({
      ...prev,
      thumbnailFile: file,
      thumbnailPreview: URL.createObjectURL(file),
    }));
  };

  // ── Song field handlers ──────────────────────────────────────────────────
  const updateSong = (id, key, value) => {
    setSongs((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [key]: value } : s))
    );
  };

  const handleSongThumbnail = (id, file) => {
    if (!file) return;
    updateSong(id, 'songThumbnailFile', file);
    updateSong(id, 'songThumbnailPreview', URL.createObjectURL(file));
  };

  const handleSongAudio = (id, file) => {
    if (!file) return;
    if (!file.type.startsWith('audio/')) { toast.error('Select a valid audio file.'); return; }
    updateSong(id, 'songFile', file);
    updateSong(id, 'songFileName', file.name);
  };

  const addSong = () => setSongs((prev) => [...prev, emptySong()]);

  const removeSong = (id) => {
    if (songs.length === 1) { toast.error("At least one track is required."); return; }
    setSongs((prev) => prev.filter((s) => s.id !== id));
  };

  // ── Submit ───────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic validation
    if (!album.thumbnailFile) { toast.error('Please upload an album cover.'); return; }
    for (const song of songs) {
      if (!song.songFile) { toast.error(`"${song.songtitle || 'A track'}" is missing an audio file.`); return; }
      if (!song.songThumbnailFile) { toast.error(`"${song.songtitle || 'A track'}" is missing a cover image.`); return; }
    }

    try {
      setIsSubmitting(true);
      toast.loading('Uploading album cover...', { id: 'upload' });

      // 1. Upload album thumbnail
      const albumThumbnailUrl = await uploadToCloudinary(album.thumbnailFile, 'image');

      // 2. Upload each song's audio + thumbnail
      const uploadedSongs = [];
      for (let i = 0; i < songs.length; i++) {
        const song = songs[i];
        toast.loading(`Uploading track ${i + 1} of ${songs.length}...`, { id: 'upload' });

        const [audioUrl, thumbUrl] = await Promise.all([
          uploadToCloudinary(song.songFile, 'video'), // Cloudinary uses 'video' for audio
          uploadToCloudinary(song.songThumbnailFile, 'image'),
        ]);

        uploadedSongs.push({
          songtitle: song.songtitle,
          songSingers: song.songSingers,
          duration: song.duration,
          songThumbnail: thumbUrl,
          url: audioUrl,
        });
      }

      // 3. Save to Firestore
      toast.loading('Saving to database...', { id: 'upload' });
      await addDoc(collection(_DB, 'music_musify'), {
        albumTitle: album.albumTitle,
        albumdescription: album.albumdescription,
        albumlang: album.albumlang,
        albumdate: album.albumdate,
        Thumbnail: albumThumbnailUrl,
        Songs: uploadedSongs,
        createdAt: new Date().toISOString(),
      });

      toast.success('Album published successfully!', { id: 'upload' });

      // Reset form
      setAlbum({ albumTitle: '', albumdescription: '', albumlang: '', albumdate: '', thumbnailFile: null, thumbnailPreview: null });
      setSongs([emptySong()]);

    } catch {
      toast.error('Failed to publish album. Please try again.', { id: 'upload' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="max-w-4xl mx-auto px-6 py-10 pb-20">

      {/* Page header */}
      <div className="mb-8 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center">
          <MdLibraryMusic className="text-violet-600 dark:text-violet-400 text-xl" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Create New Album
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">
            Fill in the details and upload tracks to publish.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* ── Album Info Card ──────────────────────────────────────────── */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 p-6 shadow-sm">
          <h2 className="text-base font-bold text-gray-900 dark:text-white mb-5 pb-3 border-b border-gray-100 dark:border-slate-800">
            Album Details
          </h2>

          <div className="flex flex-col md:flex-row gap-6">

            {/* Thumbnail upload */}
            <label className="flex-shrink-0 cursor-pointer group">
              <div className="w-40 h-40 rounded-2xl bg-gray-100 dark:bg-slate-800 border-2 border-dashed border-gray-300 dark:border-slate-700 group-hover:border-violet-400 dark:group-hover:border-violet-600 transition-colors overflow-hidden flex items-center justify-center relative">
                {album.thumbnailPreview ? (
                  <img
                    src={album.thumbnailPreview}
                    alt="Cover"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-gray-400 group-hover:text-violet-500 transition-colors px-4 text-center">
                    <MdCloudUpload className="text-3xl" />
                    <span className="text-xs font-medium leading-tight">Upload Cover</span>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleThumbnailChange}
                />
              </div>
              <p className="text-xs text-center text-gray-400 mt-2">Album cover</p>
            </label>

            {/* Text fields */}
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className={labelClass}>Album Title</label>
                <input
                  type="text"
                  name="albumTitle"
                  value={album.albumTitle}
                  onChange={handleAlbumChange}
                  required
                  placeholder="e.g. Midnight Echoes"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Language</label>
                <input
                  type="text"
                  name="albumlang"
                  value={album.albumlang}
                  onChange={handleAlbumChange}
                  required
                  placeholder="e.g. Tamil, English"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Release Date</label>
                <input
                  type="date"
                  name="albumdate"
                  value={album.albumdate}
                  onChange={handleAlbumChange}
                  required
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Description</label>
                <textarea
                  name="albumdescription"
                  value={album.albumdescription}
                  onChange={handleAlbumChange}
                  rows={3}
                  placeholder="A short description of the album..."
                  className={`${inputClass} resize-none`}
                />
              </div>
            </div>
          </div>
        </section>

        {/* ── Tracks Card ─────────────────────────────────────────────── */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5 pb-3 border-b border-gray-100 dark:border-slate-800">
            <h2 className="text-base font-bold text-gray-900 dark:text-white">
              Tracks <span className="text-gray-400 font-normal text-sm ml-1">({songs.length})</span>
            </h2>
            <button
              type="button"
              onClick={addSong}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400 hover:bg-violet-100 dark:hover:bg-violet-900/40 text-xs font-bold transition-colors"
            >
              <MdAdd className="text-base" /> Add Track
            </button>
          </div>

          <AnimatePresence initial={false}>
            <div className="space-y-4">
              {songs.map((song, index) => (
                <motion.div
                  key={song.id}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="relative p-4 rounded-xl bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700"
                >
                  {/* Track number + delete */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-violet-100 dark:bg-violet-900/40 flex items-center justify-center">
                        <span className="text-xs font-bold text-violet-600 dark:text-violet-400">{index + 1}</span>
                      </div>
                      <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                        {song.songtitle || `Track ${index + 1}`}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeSong(song.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      aria-label="Remove track"
                    >
                      <MdDelete className="text-lg" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Song title */}
                    <div>
                      <label className={labelClass}>Song Title</label>
                      <input
                        type="text"
                        value={song.songtitle}
                        onChange={(e) => updateSong(song.id, 'songtitle', e.target.value)}
                        required
                        placeholder="e.g. Night Drive"
                        className={inputClass}
                      />
                    </div>

                    {/* Singers */}
                    <div>
                      <label className={labelClass}>Artist(s)</label>
                      <input
                        type="text"
                        value={song.songSingers}
                        onChange={(e) => updateSong(song.id, 'songSingers', e.target.value)}
                        required
                        placeholder="e.g. Anirudh, Sid Sriram"
                        className={inputClass}
                      />
                    </div>

                    {/* Duration */}
                    <div>
                      <label className={labelClass}>Duration</label>
                      <input
                        type="text"
                        value={song.duration}
                        onChange={(e) => updateSong(song.id, 'duration', e.target.value)}
                        required
                        placeholder="e.g. 3:45"
                        className={inputClass}
                      />
                    </div>

                    {/* Song thumbnail */}
                    <div>
                      <label className={labelClass}>Track Cover</label>
                      <label className="flex items-center gap-3 cursor-pointer group">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-200 dark:bg-slate-700 flex-shrink-0 flex items-center justify-center border border-gray-300 dark:border-slate-600 group-hover:border-violet-400 transition-colors">
                          {song.songThumbnailPreview ? (
                            <img src={song.songThumbnailPreview} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <MdCloudUpload className="text-gray-400 text-lg" />
                          )}
                        </div>
                        <span className="text-xs text-gray-500 dark:text-gray-400 group-hover:text-violet-500 transition-colors truncate">
                          {song.songThumbnailPreview ? 'Change image' : 'Choose image'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleSongThumbnail(song.id, e.target.files[0])}
                        />
                      </label>
                    </div>

                    {/* Audio file */}
                    <div className="sm:col-span-2">
                      <label className={labelClass}>Audio File</label>
                      <label className="flex items-center gap-3 cursor-pointer group w-full">
                        <div className={`flex-1 flex items-center gap-3 px-4 py-2.5 rounded-xl border border-dashed transition-colors ${
                          song.songFileName
                            ? 'bg-green-50 dark:bg-green-900/10 border-green-300 dark:border-green-800'
                            : 'bg-gray-50 dark:bg-slate-800 border-gray-300 dark:border-slate-600 group-hover:border-violet-400'
                        }`}>
                          <MdMusicNote className={`text-xl flex-shrink-0 ${song.songFileName ? 'text-green-500' : 'text-gray-400'}`} />
                          <span className={`text-xs font-medium truncate ${
                            song.songFileName ? 'text-green-700 dark:text-green-400' : 'text-gray-400 group-hover:text-violet-500'
                          }`}>
                            {song.songFileName || 'Choose MP3 / audio file'}
                          </span>
                        </div>
                        <input
                          type="file"
                          accept="audio/*"
                          className="hidden"
                          onChange={(e) => handleSongAudio(song.id, e.target.files[0])}
                        />
                      </label>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        </section>

        {/* ── Submit ──────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-gray-400">
            {songs.length} track{songs.length !== 1 ? 's' : ''} · all files upload to Cloudinary
          </p>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 px-8 py-3 bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white font-bold rounded-xl shadow-lg shadow-violet-500/20 transition-all disabled:opacity-60 disabled:cursor-not-allowed min-w-[160px] justify-center"
          >
            {isSubmitting ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <MdCloudUpload className="text-lg" />
                Publish Album
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  );
};

export default Createalbum;