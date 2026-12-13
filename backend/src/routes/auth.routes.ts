import { Router } from "express";
import { RateLimitRequestHandler } from "express-rate-limit";
import { login, register } from "../controllers/auth.controller.js";
import { loginRateLimiter } from "../middleware/rateLimiter.middleware.js";

export function createAuthRouter(
  loginLimiter: RateLimitRequestHandler = loginRateLimiter
): Router {
  const router = Router();

  router.post("/register", register);
  router.post("/login", loginLimiter, login);

  return router;
}

export default createAuthRouter();
