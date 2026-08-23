/* eslint-disable no-console */

const LEVELS = ["error", "warn", "info", "debug"];
const configuredLevel = (process.env.LOG_LEVEL || "info").toLowerCase();
const maxLevelIndex = LEVELS.includes(configuredLevel) ? LEVELS.indexOf(configuredLevel) : 2;

function timestamp() {
  return new Date().toISOString();
}

function log(level, message, meta) {
  const levelIndex = LEVELS.indexOf(level);
  if (levelIndex > maxLevelIndex) return;

  const line = `[${timestamp()}] [${level.toUpperCase()}] ${message}`;
  const consoleMethod = level === "error" ? console.error : level === "warn" ? console.warn : console.log;

  if (meta !== undefined) {
    consoleMethod(line, meta);
  } else {
    consoleMethod(line);
  }
}

export const logger = {
  error: (message, meta) => log("error", message, meta),
  warn: (message, meta) => log("warn", message, meta),
  info: (message, meta) => log("info", message, meta),
  debug: (message, meta) => log("debug", message, meta),
};
