const KEY = 'musify_liked_songs';

export const getLikedSongs = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
};

export const toggleLikedSong = (song) => {
  const liked = getLikedSongs();
  const exists = liked.some((s) => s.songtitle === song.songtitle);
  const updated = exists
    ? liked.filter((s) => s.songtitle !== song.songtitle)
    : [song, ...liked];
  localStorage.setItem(KEY, JSON.stringify(updated));
  return !exists; // returns true if now liked
};

export const isSongLiked = (song) => {
  return getLikedSongs().some((s) => s.songtitle === song.songtitle);
};