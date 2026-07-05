import React, { useMemo, useEffect, useState } from "react";
import { useLocation, Navigate, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { MdArrowBack, MdShare, MdPlayArrow, MdPause } from "react-icons/md";
import { useMyGarage } from "../../Routes/GarageContext";
import { addToRecentlyPlayed } from "../../utils/recentlyPlayed";
import { shareAlbum, shareSong } from "../../utils/share";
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

  useEffect(() => {
    if (albumData) {
      addToRecentlyPlayed(albumData);
    }
  }, [albumData?.albumTitle]);

  const songs = useMemo(() => {
    if (!albumData) return [];
    if (albumData.Songs && Array.isArray(albumData.Songs)) return albumData.Songs;
    if (albumData.songs && Array.isArray(albumData.songs)) return albumData.songs;
    return [];
  }, [albumData]);

  if (!albumData) return <Navigate to="/" replace />;

  const handleSongClick = (index) => {
    if (!authuser) {
      toast.error("Please login to play songs");
      navigate("/login");
      return;
    }
    setSongs(songs);
    setCurrentSongIndex(index);
    setIsPlaying(true);
  };

  const handlePlayAll = () => {
    if (!authuser) {
      toast.error("Please login to play songs");
      navigate("/login");
      return;
    }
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
            <p className="text-xs font-bold uppercase tracking-widest text-violet-500 mb-2">
              Album
            </p>
            <h1 className="text-4xl font-extrabold">{albumData.albumTitle}</h1>
            <p className="mt-4 text-gray-600 dark:text-gray-300">
              {albumData.albumdescription}
            </p>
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

          {/* Action buttons */}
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
              <th className="py-4 w-10" />
            </tr>
          </thead>
          <tbody>
            {songs.map((song, index) => (
              <tr
                key={index}
                onClick={() => handleSongClick(index)}
                className={`cursor-pointer border-b border-gray-50 dark:border-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group ${
                  currentSongIndex === index
                    ? 'bg-violet-50 dark:bg-violet-900/30'
                    : ''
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
                  <button
                    onClick={(e) => handleShareSong(e, song, index)}
                    className="p-1.5 rounded-lg text-gray-300 dark:text-gray-600 hover:text-violet-500 dark:hover:text-violet-400 opacity-0 group-hover:opacity-100 transition-all"
                    aria-label="Share song"
                  >
                    <MdShare className={`text-lg ${sharingIndex === index ? 'animate-pulse text-violet-500' : ''}`} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.section>
  );
};

export default AlbumDetails;