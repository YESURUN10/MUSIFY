export const shareAlbum = async (album) => {
  const url = `${window.location.origin}/albumDetails/${encodeURIComponent(album.albumTitle)}`;
  const shareData = {
    title: album.albumTitle,
    text: `🎵 Listen to ${album.albumTitle} on MusiFy`,
    url,
  };

  // Mobile — use native share sheet
  if (navigator.share) {
    try {
      await navigator.share(shareData);
      return 'shared';
    } catch (err) {
      if (err.name !== 'AbortError') {
        await copyToClipboard(url);
        return 'copied';
      }
      return 'cancelled';
    }
  }

  // Desktop — copy to clipboard
  await copyToClipboard(url);
  return 'copied';
};

export const shareSong = async (song, albumTitle) => {
  const url = `${window.location.origin}/albumDetails/${encodeURIComponent(albumTitle)}`;
  const shareData = {
    title: song.songtitle,
    text: `🎵 Listen to ${song.songtitle} by ${song.songSingers} on MusiFy`,
    url,
  };

  if (navigator.share) {
    try {
      await navigator.share(shareData);
      return 'shared';
    } catch (err) {
      if (err.name !== 'AbortError') {
        await copyToClipboard(url);
        return 'copied';
      }
      return 'cancelled';
    }
  }

  await copyToClipboard(url);
  return 'copied';
};

const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Fallback for older browsers
    const el = document.createElement('textarea');
    el.value = text;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
  }
};