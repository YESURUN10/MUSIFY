// ✅ FIX: Added missing imports for `motion` and `MdSearch`. Removed unused `AnimatePresence`.
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { MdPlayArrow, MdShuffle, MdSearch } from 'react-icons/md';
import { _DB } from '../Backend/Firebase';

const Home = () => {
  const [featuredAlbums, setFeaturedAlbums] = useState([]);
  const [loading, setLoading] = useState(true);

  const genres = [
    { name: 'Pop', icon: '🎵' },
    { name: 'Hip Hop', icon: '🎤' },
    { name: 'Rock', icon: '🎸' },
    { name: 'Electronic', icon: '⚡' },
    { name: 'R&B', icon: '💖' },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const q = query(collection(_DB, 'music_musify'), orderBy('albumdate', 'desc'), limit(10));
        const snap = await getDocs(q);
        setFeaturedAlbums(snap.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
      } catch {
        // Error handled silently — user sees loading state end
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  const stagger = {
    show: { transition: { staggerChildren: 0.1 } },
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin" />
          <p className="text-gray-400 text-sm animate-pulse font-medium">Loading your music...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-gray-900 dark:text-white transition-colors duration-300">

      {/* Hero */}
      <motion.section
        className="relative min-h-[80vh] flex items-center justify-center overflow-hidden bg-gradient-to-br from-violet-900 via-purple-900 to-slate-900 px-4"
        initial="hidden"
        animate="show"
        variants={stagger}
      >
        {/* Background blobs */}
        <div className="absolute top-16 left-16 w-72 h-72 bg-violet-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-20 right-16 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 text-center max-w-4xl mx-auto">
          <motion.p variants={fadeUp} className="text-violet-300 text-sm font-bold uppercase tracking-widest mb-4">
            🎧 Welcome to MusiFy
          </motion.p>
          <motion.h1
            variants={fadeUp}
            className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight"
          >
            The Future of<br />
            <span className="bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">
              Music Streaming
            </span>
          </motion.h1>
          <motion.p variants={fadeUp} className="text-gray-300 text-lg mb-10 max-w-2xl mx-auto leading-relaxed">
            Discover, play, and share millions of songs with crystal-clear audio and personalized recommendations.
          </motion.p>
          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <NavLink
              to="/"
              className="px-8 py-4 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-2xl transition-all shadow-xl shadow-violet-500/30 flex items-center justify-center gap-2"
            >
              <MdPlayArrow className="text-xl" /> Start Listening
            </NavLink>
            <button className="px-8 py-4 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white font-bold rounded-2xl border border-white/20 transition-all flex items-center justify-center gap-2">
              <MdShuffle className="text-xl" /> Surprise Me
            </button>
          </motion.div>
          <motion.div variants={fadeUp} className="max-w-xl mx-auto relative">
            <MdSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
            <input
              type="text"
              placeholder="Search for anything..."
              className="w-full pl-14 pr-6 py-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-400/50 transition-all"
            />
          </motion.div>
        </div>
      </motion.section>

      {/* Featured Albums */}
      <section className="py-20 px-6 lg:px-16 max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-1.5 h-10 bg-gradient-to-b from-violet-500 to-purple-600 rounded-full" />
          <h2 className="text-3xl font-extrabold">Featured Albums</h2>
        </div>
        <motion.div
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6"
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          {featuredAlbums.map((album) => (
            <motion.div key={album.id} variants={fadeUp}>
              <NavLink
                to={`albumDetails/${encodeURIComponent(album.albumTitle)}`}
                state={album}
                className="group block"
              >
                <div className="relative overflow-hidden rounded-2xl aspect-square mb-3 shadow-sm group-hover:shadow-xl transition-shadow duration-300">
                  <img
                    src={album.Thumbnail}
                    alt={album.albumTitle}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300 flex items-end justify-end p-3">
                    <div className="w-11 h-11 bg-violet-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 shadow-lg">
                      <MdPlayArrow className="text-white text-2xl ml-0.5" />
                    </div>
                  </div>
                </div>
                <h3 className="font-bold text-sm truncate group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                  {album.albumTitle}
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">{album.albumlang}</p>
              </NavLink>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Genre Section */}
      <section className="py-16 px-6 lg:px-16 max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-1.5 h-10 bg-gradient-to-b from-amber-400 to-orange-500 rounded-full" />
          <h2 className="text-3xl font-extrabold">Browse by Genre</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {genres.map((genre) => (
            <motion.button
              key={genre.name}
              whileHover={{ scale: 1.04, y: -4 }}
              whileTap={{ scale: 0.97 }}
              className="p-5 rounded-2xl bg-gray-100 dark:bg-slate-800 hover:bg-violet-50 dark:hover:bg-violet-900/20 border border-transparent hover:border-violet-200 dark:hover:border-violet-800 transition-all text-left"
            >
              <div className="text-3xl mb-2">{genre.icon}</div>
              <h3 className="font-bold text-sm text-gray-800 dark:text-white">{genre.name}</h3>
            </motion.button>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;