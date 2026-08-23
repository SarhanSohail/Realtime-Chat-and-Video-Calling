const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api";

/**
 * Stream's WebSocket handshake rejects the connection if a user's custom
 * data (which includes the "image" field) exceeds 5KB total. Profile
 * pictures uploaded from a device are stored as base64 data URLs, which
 * are far larger than that limit, so we can't hand those to Stream
 * directly. Instead we point Stream at our own backend's avatar endpoint,
 * which decodes and serves the same image as a normal, short URL — so
 * uploaded photos still show up correctly inside chat and video calls.
 */
export function getStreamSafeImage(url, userId) {
  if (!url || typeof url !== "string") return undefined;
  if (url.startsWith("data:")) {
    return userId ? `${API_BASE_URL}/avatars/${userId}` : undefined;
  }
  return url;
}
