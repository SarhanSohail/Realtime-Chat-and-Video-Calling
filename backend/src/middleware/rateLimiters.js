import rateLimit from "express-rate-limit";

/**
 * Applied to signup/login only: tight enough to slow down credential
 * stuffing / brute-force attempts, loose enough not to bother a real user
 * who mistypes their password a few times.
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many attempts. Please try again in a few minutes." },
});

/**
 * Applied to the whole API as a baseline safety net against runaway
 * clients or scripted abuse.
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests. Please slow down and try again shortly." },
});
