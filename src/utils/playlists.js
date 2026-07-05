import {
  collection, addDoc, getDocs, doc,
  updateDoc, deleteDoc, query, where, serverTimestamp
} from 'firebase/firestore';
import { _DB } from '../Backend/Firebase';

const COL = 'playlists';

export const getUserPlaylists = async (uid) => {
  const q = query(collection(_DB, COL), where('uid', '==', uid));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const createPlaylist = async (uid, name) => {
  const ref = await addDoc(collection(_DB, COL), {
    uid,
    name,
    songs: [],
    createdAt: serverTimestamp(),
  });
  return ref.id;
};

export const addSongToPlaylist = async (playlistId, song, currentSongs) => {
  const already = currentSongs.some((s) => s.songtitle === song.songtitle);
  if (already) return 'exists';
  await updateDoc(doc(_DB, COL, playlistId), {
    songs: [...currentSongs, song],
  });
  return 'added';
};

export const removeSongFromPlaylist = async (playlistId, song, currentSongs) => {
  const updated = currentSongs.filter((s) => s.songtitle !== song.songtitle);
  await updateDoc(doc(_DB, COL, playlistId), { songs: updated });
};

export const deletePlaylist = async (playlistId) => {
  await deleteDoc(doc(_DB, COL, playlistId));
};

export const renamePlaylist = async (playlistId, newName) => {
  await updateDoc(doc(_DB, COL, playlistId), { name: newName });
};