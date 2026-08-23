import { useEffect, useState } from "react";

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Avatar renders a user's profile picture and gracefully falls back to
 * a colored initials badge if no image is set or the image fails to load.
 */
export default function Avatar({
  src,
  name,
  sizeClass = "w-10",
  ringClass = "ring-2 ring-base-content/10",
  className = "",
  textClass = "text-sm",
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const showFallback = !src || failed;

  return (
    <div className={`avatar ${showFallback ? "placeholder" : ""} ${className}`}>
      <div
        className={`${sizeClass} rounded-full ${ringClass} ${
          showFallback
            ? "bg-gradient-to-br from-primary/20 to-secondary/20 text-primary flex items-center justify-center"
            : "overflow-hidden bg-base-300"
        }`}
      >
        {showFallback ? (
          <span className={`font-bold ${textClass}`}>{getInitials(name)}</span>
        ) : (
          <img src={src} alt={name || "Profile"} onError={() => setFailed(true)} />
        )}
      </div>
    </div>
  );
}
