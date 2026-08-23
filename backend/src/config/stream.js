import { StreamChat } from "stream-chat";
import { logger } from "../lib/logger.js";

const apiKey = process.env.STREAM_API_KEY;
const apiSecret = process.env.STREAM_API_SECRET;

if (!apiKey || !apiSecret) {
  logger.warn(
    "STREAM_API_KEY / STREAM_API_SECRET are not set. Chat & video features will not work until they are configured."
  );
}

const streamClient = StreamChat.getInstance(apiKey, apiSecret);

/**
 * Last-resort safety net: Stream rejects the WebSocket handshake if a
 * user's custom data (which includes the image field) exceeds 5KB total.
 * Callers should already pass a resolved URL via resolveAvatarUrl(), but
 * this guarantees a raw base64 data URL can never slip through and take
 * chat/video down again.
 */
function toStreamSafeImage(url) {
  if (!url || typeof url !== "string") return undefined;
  if (url.startsWith("data:")) return undefined;
  return url;
}

/**
 * Creates (or updates) a Stream user so they can use chat & video.
 * Stream requires every user that will chat/call to exist on their side.
 */
export async function upsertStreamUser(userData) {
  try {
    await streamClient.upsertUsers([{ ...userData, image: toStreamSafeImage(userData.image) }]);
    return userData;
  } catch (error) {
    logger.error("Error upserting Stream user:", error.message);
  }
}

/**
 * Issues a Stream token for the given user id, used by the frontend
 * to authenticate against Stream Chat/Video.
 */
export function generateStreamToken(userId) {
  return streamClient.createToken(userId.toString());
}
