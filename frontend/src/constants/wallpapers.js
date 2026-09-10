export const CHAT_WALLPAPERS = [
  { id: "none", label: "Default", preview: "" },
  {
    id: "aurora",
    label: "Aurora",
    preview:
      "radial-gradient(circle at 15% 10%, rgba(109,93,246,0.18), transparent 45%), radial-gradient(circle at 85% 20%, rgba(20,184,166,0.16), transparent 42%), radial-gradient(circle at 50% 100%, rgba(245,158,11,0.10), transparent 45%)",
  },
  {
    id: "dusk",
    label: "Dusk",
    preview: "linear-gradient(160deg, rgba(109,93,246,0.18), rgba(236,72,153,0.10) 60%, transparent)",
  },
  {
    id: "mint",
    label: "Mint",
    preview: "linear-gradient(150deg, rgba(20,184,166,0.18), rgba(59,130,246,0.09) 65%, transparent)",
  },
  {
    id: "sunset",
    label: "Sunset",
    preview: "linear-gradient(160deg, rgba(245,158,11,0.18), rgba(239,68,68,0.09) 65%, transparent)",
  },
  {
    id: "dotted",
    label: "Dotted",
    preview: "radial-gradient(rgba(109,93,246,0.22) 1px, transparent 1.5px)",
    backgroundSize: "18px 18px",
  },
];

export function getWallpaperById(id) {
  return CHAT_WALLPAPERS.find((w) => w.id === id) || CHAT_WALLPAPERS[0];
}
