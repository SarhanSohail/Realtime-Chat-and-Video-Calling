import { useEffect, useState } from "react";

const DEFAULT_WALLPAPER = { type: "builtin", id: "none" };

function storageKey(userId) {
  return `talkly-wallpaper-${userId || "guest"}`;
}

function readStoredWallpaper(userId) {
  try {
    const raw = localStorage.getItem(storageKey(userId));
    return raw ? JSON.parse(raw) : DEFAULT_WALLPAPER;
  } catch {
    return DEFAULT_WALLPAPER;
  }
}

/**
 * Persists the chat wallpaper choice in localStorage, keyed per user, so it
 * survives refreshes and future visits on this device. Applies to every
 * conversation for that user (kept as a single global preference rather
 * than per-conversation, to keep the feature simple).
 */
export function useWallpaper(userId) {
  const [wallpaper, setWallpaperState] = useState(() => readStoredWallpaper(userId));

  useEffect(() => {
    setWallpaperState(readStoredWallpaper(userId));
  }, [userId]);

  function setWallpaper(next) {
    setWallpaperState(next);
    try {
      localStorage.setItem(storageKey(userId), JSON.stringify(next));
    } catch {
      // Storage full/unavailable — the choice still applies for this session.
    }
  }

  return { wallpaper, setWallpaper };
}
