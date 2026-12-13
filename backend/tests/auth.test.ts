import express from "express";
import request from "supertest";
import { app } from "../src/app.js";
import { prisma } from "../src/config/prisma.js";
import { authenticate, AuthenticatedRequest } from "../src/middleware/auth.middleware.js";

const TEST_EMAIL_PREFIX = "tdd-auth-";
const USER_EMAIL = `${TEST_EMAIL_PREFIX}user@example.com`;
const ADMIN_ATTEMPT_EMAIL = `${TEST_EMAIL_PREFIX}admin-attempt@example.com`;

describe("Auth API & JWT Middleware (TDD)", () => {
  beforeAll(async () => {
    await prisma.user.deleteMany({
      where: {
        email: {
          startsWith: TEST_EMAIL_PREFIX,
        },
      },
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: {
        email: {
          startsWith: TEST_EMAIL_PREFIX,
        },
      },
    });
    await prisma.$disconnect();
  });

  describe("GET /api/health", () => {
    it("should remain operational and return 200", async () => {
      const res = await request(app).get("/api/health");
      expect(res.status).toBe(200);
      expect(res.body.status).toBe("ok");
      expect(res.body.database).toBe("connected");
    });
  });

  describe("POST /api/auth/register", () => {
    it("registers a new user with USER role and never returns passwordHash", async () => {
      const res = await request(app).post("/api/auth/register").send({
        name: "TDD User",
        email: USER_EMAIL,
        password: "StrongPassword123!",
      });

      expect(res.status).toBe(201);
      expect(res.body.user).toBeDefined();
      expect(res.body.user.id).toBeDefined();
      expect(res.body.user.name).toBe("TDD User");
      expect(res.body.user.email).toBe(USER_EMAIL);
      expect(res.body.user.role).toBe("USER");
      expect(res.body.user.passwordHash).toBeUndefined();
      expect(res.body.user.password).toBeUndefined();
    });

    it("ignores any ADMIN role in request body and creates USER role", async () => {
      const res = await request(app).post("/api/auth/register").send({
        name: "Escalation Attempt",
        email: ADMIN_ATTEMPT_EMAIL,
        password: "StrongPassword123!",
        role: "ADMIN",
      });

      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe("USER");
    });

    it("rejects duplicate email registration with 409", async () => {
      const res = await request(app).post("/api/auth/register").send({
        name: "Duplicate User",
        email: USER_EMAIL,
        password: "StrongPassword123!",
      });

      expect(res.status).toBe(409);
      expect(res.body.status).toBe("error");
    });

    it("rejects missing required fields with 400", async () => {
      const res = await request(app).post("/api/auth/register").send({
        email: "missing-fields@example.com",
      });

      expect(res.status).toBe(400);
      expect(res.body.status).toBe("error");
    });

    it("rejects invalid email and short password with 400", async () => {
      const res = await request(app).post("/api/auth/register").send({
        name: "Bad Input",
        email: "not-an-email",
        password: "123",
      });

      expect(res.status).toBe(400);
      expect(res.body.status).toBe("error");
    });
  });

  describe("POST /api/auth/login", () => {
    it("logs in with valid credentials and returns JWT and safe user details", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: USER_EMAIL,
        password: "StrongPassword123!",
      });

      expect(res.status).toBe(200);
      expect(typeof res.body.token).toBe("string");
      expect(res.body.token.split(".").length).toBe(3);
      expect(res.body.user).toBeDefined();
      expect(res.body.user.email).toBe(USER_EMAIL);
      expect(res.body.user.role).toBe("USER");
      expect(res.body.user.passwordHash).toBeUndefined();
    });

    it("rejects incorrect password with 401 and a generic message", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: USER_EMAIL,
        password: "WrongPassword999!",
      });

      expect(res.status).toBe(401);
      expect(res.body.status).toBe("error");
      expect(res.body.message).toBe("Invalid email or password.");
    });

    it("rejects non-existent email with 401 and the same generic message", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "nonexistent-user@example.com",
        password: "StrongPassword123!",
      });

      expect(res.status).toBe(401);
      expect(res.body.status).toBe("error");
      expect(res.body.message).toBe("Invalid email or password.");
    });

    it("rejects missing login fields with 400", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: USER_EMAIL,
      });

      expect(res.status).toBe(400);
      expect(res.body.status).toBe("error");
    });
  });

  describe("JWT authenticate middleware", () => {
    const protectedApp = express();
    protectedApp.get("/protected", authenticate, (req: AuthenticatedRequest, res) => {
      res.status(200).json({ user: req.user });
    });

    it("rejects requests without an Authorization header with 401", async () => {
      const res = await request(protectedApp).get("/protected");
      expect(res.status).toBe(401);
    });

    it("rejects requests with an invalid JWT with 401", async () => {
      const res = await request(protectedApp)
        .get("/protected")
        .set("Authorization", "Bearer invalid.jwt.token");
      expect(res.status).toBe(401);
    });

    it("allows requests with a valid JWT and attaches user payload", async () => {
      const loginRes = await request(app).post("/api/auth/login").send({
        email: USER_EMAIL,
        password: "StrongPassword123!",
      });

      const res = await request(protectedApp)
        .get("/protected")
        .set("Authorization", `Bearer ${loginRes.body.token}`);

      expect(res.status).toBe(200);
      expect(res.body.user).toMatchObject({
        email: USER_EMAIL,
        role: "USER",
      });
    });
  });
});
