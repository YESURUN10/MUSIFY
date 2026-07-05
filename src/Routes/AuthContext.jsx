import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import toast from 'react-hot-toast';
import { _Auth } from '../Backend/Firebase';
import { MyGarage } from './GarageContext';

export default function AuthProvider({ children }) {
  const [authuser, setAuthuser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [songs, setSongs] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSongIndex, setCurrentSongIndex] = useState(null);
  const [isShuffled, setIsShuffled] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(_Auth, async (userInfo) => {
      if (userInfo && userInfo.emailVerified) {
        setAuthuser(userInfo);
      } else {
        if (userInfo && !userInfo.emailVerified) {
          await signOut(_Auth);
        }
        setAuthuser(null);
      }
      setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      await signOut(_Auth);
      setAuthuser(null);
      setSongs([]);
      setIsPlaying(false);
      setCurrentSongIndex(null);
      toast.success('Logged out successfully');
    } catch (err) {
      toast.error('Failed to log out');
    }
  }, []);

  // ✅ Safe next — wraps around, supports shuffle
  const goToNext = useCallback(() => {
    if (!songs.length) return;
    if (isShuffled) {
      // Pick a random index that isn't the current one
      let next;
      do {
        next = Math.floor(Math.random() * songs.length);
      } while (songs.length > 1 && next === currentSongIndex);
      setCurrentSongIndex(next);
    } else {
      // Wrap around to 0 when at the end
      setCurrentSongIndex((prev) =>
        prev === null ? 0 : (prev + 1) % songs.length
      );
    }
    setIsPlaying(true);
  }, [songs.length, isShuffled, currentSongIndex]);

  // ✅ Safe prev — wraps around to last song
  const goToPrev = useCallback(() => {
    if (!songs.length) return;
    setCurrentSongIndex((prev) =>
      prev === null ? 0 : (prev - 1 + songs.length) % songs.length
    );
    setIsPlaying(true);
  }, [songs.length]);

  const contextValue = useMemo(() => ({
    authuser,
    isAuthLoading,
    handlelogout: handleLogout,
    songs,
    setSongs,
    isPlaying,
    setIsPlaying,
    currentSongIndex,
    setCurrentSongIndex,
    isShuffled,
    setIsShuffled,
    goToNext,
    goToPrev,
  }), [
    authuser,
    isAuthLoading,
    handleLogout,
    songs,
    isPlaying,
    currentSongIndex,
    isShuffled,
    goToNext,
    goToPrev,
  ]);

  if (isAuthLoading) {
    return (
      <div className="w-screen h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-slate-950 transition-colors">
        <div className="w-12 h-12 border-4 border-violet-200 dark:border-slate-800 border-t-violet-600 dark:border-t-violet-500 rounded-full animate-spin" />
        <p className="mt-4 text-gray-400 font-medium tracking-wide text-sm animate-pulse">
          Loading MusiFy...
        </p>
      </div>
    );
  }

  return (
    <MyGarage.Provider value={contextValue}>
      {children}
    </MyGarage.Provider>
  );
}