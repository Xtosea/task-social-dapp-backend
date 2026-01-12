import rateLimit from "express-rate-limit";

export const taskCompleteLimiter = rateLimit({
  windowMs: 1000 * 60 * 60, // 1 hour
  max: 10, // max completions per IP per hour
  message: "Too many requests from this IP, slow down",
  standardHeaders: true,
  legacyHeaders: false,
});