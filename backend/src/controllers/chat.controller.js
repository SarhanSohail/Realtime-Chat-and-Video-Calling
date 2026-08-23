import { generateStreamToken } from "../config/stream.js";
import { logger } from "../lib/logger.js";

export function getStreamToken(req, res) {
  try {
    const token = generateStreamToken(req.user._id);
    res.status(200).json({ token });
  } catch (error) {
    logger.error("Error in getStreamToken controller:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
}
