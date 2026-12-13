import { rateLimit, RateLimitRequestHandler } from "express-rate-limit";

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

/**
 * Creates an IP-based rate limiter for login attempts:
 * allows up to 5 failed attempts per 15-minute window and skips successful logins.
 */
export function createLoginRateLimiter(): RateLimitRequestHandler {
  return rateLimit({
    windowMs: FIFTEEN_MINUTES_MS,
    limit: 5,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      message: "Too many failed login attempts. Please try again after 15 minutes.",
    },
  });
}

export const loginRateLimiter = createLoginRateLimiter();
