const KEY = 'musify_recently_played';
const MAX = 10;

export const addToRecentlyPlayed = (album) => {
  try {
    const existing = getRecentlyPlayed();
    const filtered = existing.filter((a) => a.albumTitle !== album.albumTitle);
    const updated = [album, ...filtered].slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(updated));
  } catch {}
};

export const getRecentlyPlayed = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
};

export const clearRecentlyPlayed = () => {
  try { localStorage.removeItem(KEY); } catch {}
};