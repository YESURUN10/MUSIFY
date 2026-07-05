import React, { useEffect, useState, useMemo } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { NavLink, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MdPlayArrow, MdSearchOff, MdFiberNew, MdTrendingUp, MdHistory } from 'react-icons/md';
import { _DB } from '../../Backend/Firebase';
import { getRecentlyPlayed } from '../../utils/recentlyPlayed';

const AlbumSkeleton = () => (
  <div className="animate-pulse">
    <div className="aspect-square rounded-2xl bg-gray-200 dark:bg-slate-800 mb-3" />
    <div className="h-3.5 bg-gray-200 dark:bg-slate-800 rounded-full mb-2 w-3/4" />
    <div className="h-3 bg-gray-200 dark:bg-slate-800 rounded-full w-1/2" />
  </div>
);

const AlbumCard = ({ album }) => (
  <NavLink
    to={`albumDetails/${encodeURIComponent(album.albumTitle)}`}
    state={album}
    className="group flex flex-col outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-2xl"
  >
    <div className="relative overflow-hidden rounded-2xl aspect-square mb-3 shadow-sm group-hover:shadow-xl transition-shadow duration-300 bg-gray-100 dark:bg-slate-800">
      <img
        src={album.Thumbnail}
        alt={album.albumTitle}
        loading="lazy"
        className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500 ease-out"
      />
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300 flex items-end justify-end p-3">
        <div className="w-11 h-11 bg-violet-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 shadow-lg shadow-violet-500/40">
          <MdPlayArrow className="text-white text-2xl ml-0.5" />
        </div>
      </div>
    </div>
    <h2 className="text-gray-900 dark:text-white text-sm font-bold truncate group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
      {album.albumTitle}
    </h2>
    <p className="text-xs text-gray-400 truncate mt-0.5">
      {album.albumlang || 'Various'} • {album.albumdate || 'New Release'}
    </p>
  </NavLink>
);

const colorMap = {
  violet: { bar: 'bg-violet-500', icon: 'text-violet-500' },
  purple: { bar: 'bg-purple-500', icon: 'text-purple-500' },
  amber:  { bar: 'bg-amber-500',  icon: 'text-amber-500'  },
};

const SectionHeader = ({ icon: Icon, title, color = 'violet' }) => {
  const colors = colorMap[color] || colorMap.violet;
  return (
    <div className="flex items-center gap-3 mb-6">
      <div className={`w-1 h-8 rounded-full ${colors.bar}`} />
      <Icon className={`${colors.icon} text-xl`} />
      <h2 className="text-xl font-extrabold text-gray-900 dark:text-white tracking-tight">{title}</h2>
    </div>
  );
};

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };

const AlbumMainPage = () => {
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);  // ✅ moved inside component
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('q') || '';

  // ✅ Load recently played from localStorage
  useEffect(() => {
    setRecentlyPlayed(getRecentlyPlayed());
  }, []);

  useEffect(() => {
    let isMounted = true;
    const fetchAlbums = async () => {
      try {
        setLoading(true);
        const snapshot = await getDocs(collection(_DB, 'music_musify'));
        if (isMounted) {
          setAlbums(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
          setError(null);
        }
      } catch (err) {
        if (isMounted) setError('Failed to load albums. Please check your connection.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchAlbums();
    return () => { isMounted = false; };
  }, []);

  const filteredAlbums = useMemo(() => {
    if (!searchQuery.trim()) return albums;
    const q = searchQuery.toLowerCase();
    return albums.filter(
      (a) =>
        a.albumTitle?.toLowerCase().includes(q) ||
        a.albumlang?.toLowerCase().includes(q) ||
        a.albumdate?.toLowerCase().includes(q)
    );
  }, [albums, searchQuery]);

  const sections = useMemo(() => {
    if (albums.length === 0) return [];
    const langMap = {};
    albums.forEach((album) => {
      const lang = album.albumlang?.trim() || 'Other';
      if (!langMap[lang]) langMap[lang] = [];
      langMap[lang].push(album);
    });
    return Object.entries(langMap).sort((a, b) => b[1].length - a[1].length);
  }, [albums]);

  const featured = albums[0];
  const recentAlbums = [...albums].slice(0, 10);

  if (loading) {
    return (
      <div className="w-full max-w-7xl mx-auto px-6 py-10">
        <div className="h-8 w-48 bg-gray-200 dark:bg-slate-800 rounded-full mb-10 animate-pulse" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {Array.from({ length: 10 }).map((_, i) => <AlbumSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-[calc(100vh-180px)] flex items-center justify-center px-4">
        <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-2xl border border-red-200 dark:border-red-800 text-center max-w-sm">
          <h2 className="text-red-600 dark:text-red-400 font-bold text-lg mb-2">Something went wrong</h2>
          <p className="text-red-500 dark:text-red-300 text-sm mb-4">{error}</p>
          <button onClick={() => window.location.reload()} className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (searchQuery) {
    return (
      <div className="w-full max-w-7xl mx-auto px-6 py-10 pb-36">
        <header className="mb-8 border-b border-gray-200 dark:border-gray-800 pb-5">
          <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Results for <span className="text-violet-600 dark:text-violet-400">"{searchQuery}"</span>
          </h1>
          <p className="text-gray-400 mt-1 text-sm">
            {filteredAlbums.length} album{filteredAlbums.length !== 1 ? 's' : ''} found
          </p>
        </header>
        {filteredAlbums.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <MdSearchOff className="text-6xl text-gray-300 dark:text-gray-700 mb-4" />
            <h3 className="text-lg font-bold text-gray-500 dark:text-gray-400 mb-1">No albums found</h3>
            <p className="text-sm text-gray-400">Try a different search term</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div key={searchQuery} variants={container} initial="hidden" animate="show"
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {filteredAlbums.map((album, i) => (
                <motion.div variants={item} key={album.id || i}>
                  <AlbumCard album={album} />
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    );
  }

  return (
    <div className="w-full pb-36">

      {/* ── Hero / Featured Album ──────────────────────────────────────── */}
      {featured && (
        <div className="relative overflow-hidden bg-gradient-to-br from-violet-900 via-purple-900 to-slate-900 px-6 md:px-12 py-12">
          <div className="absolute inset-0 opacity-20">
            <img src={featured.Thumbnail} alt="" className="w-full h-full object-cover blur-2xl scale-110" />
          </div>
          <div className="relative z-10 max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-8">
            <NavLink
              to={`albumDetails/${encodeURIComponent(featured.albumTitle)}`}
              state={featured}
              className="group flex-shrink-0"
            >
              <div className="relative w-48 h-48 md:w-56 md:h-56 rounded-2xl overflow-hidden shadow-2xl shadow-black/50">
                <img src={featured.Thumbnail} alt={featured.albumTitle} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
                  <div className="w-14 h-14 bg-white/90 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-xl">
                    <MdPlayArrow className="text-violet-700 text-3xl ml-0.5" />
                  </div>
                </div>
              </div>
            </NavLink>
            <div className="text-white text-center md:text-left">
              <p className="text-violet-300 text-xs font-bold uppercase tracking-widest mb-2">Featured Album</p>
              <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight mb-3">
                {featured.albumTitle}
              </h1>
              <p className="text-gray-300 text-sm leading-relaxed max-w-lg mb-4 line-clamp-2">
                {featured.albumdescription}
              </p>
              <div className="flex flex-wrap gap-2 justify-center md:justify-start mb-6">
                <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-medium">{featured.albumlang}</span>
                <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-medium">{featured.albumdate}</span>
                <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-medium">
                  {featured.Songs?.length || 0} tracks
                </span>
              </div>
              <NavLink
                to={`albumDetails/${encodeURIComponent(featured.albumTitle)}`}
                state={featured}
                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-violet-700 font-bold rounded-xl hover:bg-violet-50 transition-colors shadow-lg"
              >
                <MdPlayArrow className="text-xl" /> Play Now
              </NavLink>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-6 pt-10 space-y-14">

        {/* ── Recently Played ─────────────────────────────────────────── */}
        {recentlyPlayed.length > 0 && (
          <section>
            <SectionHeader icon={MdHistory} title="Recently Played" color="violet" />
            <div className="flex gap-5 overflow-x-auto pb-4 scrollbar-hide">
              {recentlyPlayed.map((album, i) => (
                <div key={album.albumTitle || i} className="flex-shrink-0 w-40">
                  <AlbumCard album={album} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Recently Added ──────────────────────────────────────────── */}
        {recentAlbums.length > 0 && (
          <section>
            <SectionHeader icon={MdFiberNew} title="Recently Added" color="violet" />
            <div className="flex gap-5 overflow-x-auto pb-4 scrollbar-hide">
              {recentAlbums.map((album, i) => (
                <div key={album.id || i} className="flex-shrink-0 w-40">
                  <AlbumCard album={album} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Sections by Language ────────────────────────────────────── */}
        {sections.map(([lang, langAlbums]) => (
          <section key={lang}>
            <SectionHeader icon={MdTrendingUp} title={`${lang} Albums`} color="purple" />
            <AnimatePresence>
              <motion.div
                variants={container}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6"
              >
                {langAlbums.map((album, i) => (
                  <motion.div variants={item} key={album.id || i}>
                    <AlbumCard album={album} />
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          </section>
        ))}

      </div>
    </div>
  );
};

export default AlbumMainPage;