import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
  build: {
    rollupOptions: {
      output: {
        // Splits the heaviest, least-often-needed dependencies into their
        // own chunks so the initial page load only downloads what a
        // freshly-signed-in user actually needs (auth screens, home feed).
        manualChunks: {
          "vendor-react": ["react", "react-dom", "react-router-dom"],
          "vendor-stream-chat": ["stream-chat", "stream-chat-react"],
          "vendor-stream-video": ["@stream-io/video-react-sdk"],
          "vendor-ui": ["framer-motion", "lucide-react", "@tanstack/react-query"],
        },
      },
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test/setup.js",
    css: true,
  },
});
