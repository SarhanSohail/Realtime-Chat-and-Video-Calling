import { logger } from "../lib/logger.js";

export function notFoundHandler(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Must be registered last, after all routes. Express recognizes this as an
// error handler purely by its 4-argument signature.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  logger.error(`Unhandled error on ${req.method} ${req.originalUrl}:`, err.stack || err.message);

  if (err.type === "entity.too.large") {
    return res.status(413).json({ message: "Request payload is too large." });
  }

  const status = err.status || err.statusCode || 500;
  const message = status < 500 ? err.message : "Internal server error";

  res.status(status).json({ message });
}
