import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CheckIcon, ImageIcon, LoaderCircle, UploadIcon, XIcon } from "lucide-react";
import toast from "react-hot-toast";

import { CHAT_WALLPAPERS } from "../constants/wallpapers";
import { fileToImageDataUrl } from "../lib/image";

export default function WallpaperPicker({ wallpaper, onChange, onClose }) {
  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);

  const isCustom = wallpaper?.type === "custom";
  const activeBuiltinId = wallpaper?.type === "builtin" ? wallpaper.id : null;

  function selectBuiltin(id) {
    onChange({ type: "builtin", id });
  }

  async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setIsUploading(true);
    try {
      const dataUrl = await fileToImageDataUrl(file, { maxDimension: 900, quality: 0.78 });
      onChange({ type: "custom", dataUrl });
      toast.success("Wallpaper updated");
    } catch (err) {
      toast.error(err.message || "Could not use that image");
    } finally {
      setIsUploading(false);
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40 backdrop-blur-sm animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="surface-card w-full sm:max-w-md rounded-b-none sm:rounded-2xl p-5 sm:p-6 animate-scale-in max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg">Chat Wallpaper</h3>
          <button
            onClick={onClose}
            aria-label="Close"
            className="btn btn-ghost btn-sm btn-circle"
          >
            <XIcon className="size-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {CHAT_WALLPAPERS.map((w) => (
            <button
              key={w.id}
              onClick={() => selectBuiltin(w.id)}
              className={`relative aspect-square rounded-xl border-2 overflow-hidden bg-base-200 transition-all ${
                activeBuiltinId === w.id
                  ? "border-primary shadow-glow"
                  : "border-base-content/[0.08] hover:border-primary/40"
              }`}
              style={
                w.preview
                  ? { backgroundImage: w.preview, backgroundSize: w.backgroundSize || "cover" }
                  : undefined
              }
              aria-label={w.label}
            >
              {activeBuiltinId === w.id && (
                <span className="absolute inset-0 flex items-center justify-center bg-primary/15">
                  <CheckIcon className="size-6 text-primary drop-shadow" strokeWidth={3} />
                </span>
              )}
              <span className="absolute bottom-1 inset-x-0 text-center text-[10px] font-semibold text-base-content/70">
                {w.label}
              </span>
            </button>
          ))}

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className={`relative aspect-square rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-1 transition-all ${
              isCustom ? "border-primary text-primary" : "border-base-content/20 text-base-content/50 hover:border-primary/40"
            }`}
          >
            {isUploading ? (
              <LoaderCircle className="size-5 animate-spin" />
            ) : isCustom ? (
              <>
                <img src={wallpaper.dataUrl} alt="Custom wallpaper" className="absolute inset-0 w-full h-full object-cover rounded-[10px]" />
                <span className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-[10px]">
                  <CheckIcon className="size-6 text-white drop-shadow" strokeWidth={3} />
                </span>
              </>
            ) : (
              <>
                <UploadIcon className="size-5" />
                <span className="text-[10px] font-semibold">Upload</span>
              </>
            )}
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileSelect}
        />

        <p className="text-xs text-base-content/45 mt-4 flex items-center gap-1.5">
          <ImageIcon className="size-3.5" />
          Applies to all your chats on this device. JPG or PNG, up to 8MB.
        </p>
      </div>
    </div>,
    document.body
  );
}
