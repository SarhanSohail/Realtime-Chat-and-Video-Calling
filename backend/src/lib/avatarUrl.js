const SERVER_URL = process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5001}`;

/**
 * Uploaded profile pictures are stored as base64 data URLs (see User model).
 * External services like Stream Chat/Video can't be handed a data URL directly
 * — Stream's WebSocket handshake caps custom user data at 5KB, and a data URL
 * blows past that instantly. Instead we hand Stream a short, stable URL that
 * points back at our own backend, which decodes and serves the image bytes
 * on request (see avatar.controller.js). Normal http(s) URLs (e.g. the
 * "random avatar" option) are passed through unchanged.
 */
export function resolveAvatarUrl(profilePic, userId) {
  if (!profilePic) return undefined;
  if (profilePic.startsWith("data:")) {
    return userId ? `${SERVER_URL}/api/avatars/${userId}` : undefined;
  }
  return profilePic;
}
