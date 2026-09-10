import express from "express";
import "dotenv/config";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import path from "path";
import { pathToFileURL } from "url";

import { connectDB } from "./config/db.js";
import { logger } from "./lib/logger.js";
import { apiLimiter, authLimiter } from "./middleware/rateLimiters.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";
import authRoutes from "./routes/auth.route.js";
import userRoutes from "./routes/user.route.js";
import chatRoutes from "./routes/chat.route.js";
import avatarRoutes from "./routes/avatar.route.js";
import postRoutes from "./routes/post.route.js";

const app = express();
const PORT = process.env.PORT || 5001;
const __dirname = path.resolve();

app.use(
  helmet({
    // CSP disabled: this app connects to Stream's chat/video infrastructure
    // at runtime (WebSocket + API calls to Stream's own domains), and
    // helmet's default Content-Security-Policy ("default-src 'self'")
    // blocks exactly that. This never showed up in local dev — frontend
    // and backend ran on separate ports there, so the CSP header (only
    // ever attached to API responses) was never actually applied to the
    // page itself. In production, this same server serves both the page
    // and the API from one origin, so the header WOULD apply to the page
    // and silently break chat/video/avatar loading. Helmet's other
    // protections (frameguard, hsts, noSniff, etc.) remain active.
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json({ limit: "5mb" }));
app.use(cookieParser());

app.use("/api", apiLimiter);
app.use("/api/auth/signup", authLimiter);
app.use("/api/auth/login", authLimiter);

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// Public: no auth required, so external services (Stream) and <img> tags
// can fetch profile pictures directly.
app.use("/api/avatars", avatarRoutes);

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/posts", postRoutes);

// Any unmatched /api/* path gets a JSON 404 instead of falling through to
// the SPA's index.html (which the wildcard route below would otherwise serve).
app.use("/api", notFoundHandler);

// Serve the React build in production
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/dist")));

  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/dist/index.html"));
  });
}

app.use(errorHandler);

// Only start listening (and connect to Mongo) when this file is run
// directly — not when it's imported by tests via supertest, which manage
// their own ephemeral server/connections.
// NOTE: must use pathToFileURL (not manual "file://" string concatenation)
// — on Windows, process.argv[1] uses backslashes and lacks the extra
// leading slash a file:// URL needs, so a naive string comparison is
// always false there and the server would silently never start.
const isMainModule = import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainModule) {
  app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
    connectDB();
  });
}

export default app;
