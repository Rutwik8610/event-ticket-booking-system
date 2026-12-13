import bcrypt from "bcrypt";
import express from "express";
import request from "supertest";
import { Role } from "../generated/prisma/client.js";
import { prisma } from "../src/config/prisma.js";
import { errorHandler } from "../src/middleware/errorHandler.js";
import { createLoginRateLimiter } from "../src/middleware/rateLimiter.middleware.js";
import { createAuthRouter } from "../src/routes/auth.routes.js";

const TEST_EMAIL_PREFIX = "tdd-ratelimit-";
const USER_EMAIL = `${TEST_EMAIL_PREFIX}user@example.com`;
const PASSWORD = "StrongPassword123!";

function buildIsolatedAuthApp() {
  const testApp = express();
  testApp.use(express.json());
  testApp.use("/api/auth", createAuthRouter(createLoginRateLimiter()));
  testApp.use(errorHandler);
  return testApp;
}

describe("Login Rate Limiting (TDD)", () => {
  beforeAll(async () => {
    await prisma.user.deleteMany({
      where: { email: { startsWith: TEST_EMAIL_PREFIX } },
    });

    const passwordHash = await bcrypt.hash(PASSWORD, 10);
    await prisma.user.create({
      data: {
        name: "Rate Limit Test User",
        email: USER_EMAIL,
        passwordHash,
        role: Role.USER,
      },
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: { startsWith: TEST_EMAIL_PREFIX } },
    });
    await prisma.$disconnect();
  });

  it("allows normal login and returns standard rate-limit headers", async () => {
    const testApp = buildIsolatedAuthApp();
    const res = await request(testApp).post("/api/auth/login").send({
      email: USER_EMAIL,
      password: PASSWORD,
    });

    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe("string");
    expect(res.headers["ratelimit-limit"]).toBe("5");
    expect(res.headers["ratelimit-remaining"]).toBeDefined();
    expect(res.headers["ratelimit-reset"]).toBeDefined();
  });

  it("does not count successful logins toward the 5-attempt failure limit", async () => {
    const testApp = buildIsolatedAuthApp();

    for (let i = 0; i < 7; i += 1) {
      const res = await request(testApp).post("/api/auth/login").send({
        email: USER_EMAIL,
        password: PASSWORD,
      });
      expect(res.status).toBe(200);
    }
  });

  it("allows 5 failed login attempts and blocks the 6th with HTTP 429", async () => {
    const testApp = buildIsolatedAuthApp();

    for (let i = 0; i < 5; i += 1) {
      const res = await request(testApp).post("/api/auth/login").send({
        email: USER_EMAIL,
        password: "WrongPassword123!",
      });
      expect(res.status).toBe(401);
      expect(res.body.message).toBe("Invalid email or password.");
    }

    const blockedRes = await request(testApp).post("/api/auth/login").send({
      email: USER_EMAIL,
      password: "WrongPassword123!",
    });

    expect(blockedRes.status).toBe(429);
    expect(blockedRes.body).toEqual({
      message: "Too many failed login attempts. Please try again after 15 minutes.",
    });
  });

  it("does not expose whether an unknown email exists before or after rate limiting", async () => {
    const testApp = buildIsolatedAuthApp();

    for (let i = 0; i < 5; i += 1) {
      const res = await request(testApp).post("/api/auth/login").send({
        email: "does-not-exist@example.com",
        password: "WrongPassword123!",
      });
      expect(res.status).toBe(401);
      expect(res.body.message).toBe("Invalid email or password.");
    }

    const blockedRes = await request(testApp).post("/api/auth/login").send({
      email: "does-not-exist@example.com",
      password: "WrongPassword123!",
    });

    expect(blockedRes.status).toBe(429);
    expect(blockedRes.body).toEqual({
      message: "Too many failed login attempts. Please try again after 15 minutes.",
    });
  });
});
