import bcrypt from "bcrypt";
import request from "supertest";
import { Role } from "../generated/prisma/client.js";
import { app } from "../src/app.js";
import { prisma } from "../src/config/prisma.js";

const TEST_EMAIL_PREFIX = "tdd-events-";
const TEST_CODE_PREFIX = "TDD-EVT-";
const ADMIN_EMAIL = `${TEST_EMAIL_PREFIX}admin@example.com`;
const USER_EMAIL = `${TEST_EMAIL_PREFIX}user@example.com`;
const PASSWORD = "StrongPassword123!";

const futureIso = (daysFromNow: number): string => {
  const date = new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000);
  return date.toISOString();
};

const pastIso = (daysAgo: number): string => {
  const date = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
  return date.toISOString();
};

describe("Event APIs (TDD)", () => {
  let adminToken = "";
  let userToken = "";
  let userId = "";
  let createdEventId = "";
  let pastSeededEventId = "";
  let eventWithBookingId = "";

  beforeAll(async () => {
    await prisma.booking.deleteMany({
      where: { event: { eventCode: { startsWith: TEST_CODE_PREFIX } } },
    });
    await prisma.event.deleteMany({
      where: { eventCode: { startsWith: TEST_CODE_PREFIX } },
    });
    await prisma.user.deleteMany({
      where: { email: { startsWith: TEST_EMAIL_PREFIX } },
    });

    const passwordHash = await bcrypt.hash(PASSWORD, 10);
    await prisma.user.create({
      data: {
        name: "Events Admin",
        email: ADMIN_EMAIL,
        passwordHash,
        role: Role.ADMIN,
      },
    });

    const regularUser = await prisma.user.create({
      data: {
        name: "Events Regular User",
        email: USER_EMAIL,
        passwordHash,
        role: Role.USER,
      },
    });
    userId = regularUser.id;

    const adminLogin = await request(app).post("/api/auth/login").send({
      email: ADMIN_EMAIL,
      password: PASSWORD,
    });
    adminToken = adminLogin.body.token;

    const userLogin = await request(app).post("/api/auth/login").send({
      email: USER_EMAIL,
      password: PASSWORD,
    });
    userToken = userLogin.body.token;

    const pastEvent = await prisma.event.create({
      data: {
        eventCode: `${TEST_CODE_PREFIX}PAST-01`,
        name: "Past Conference",
        venue: "Old Hall",
        category: "Technology",
        dateTime: new Date(pastIso(2)),
        ticketPrice: 50,
        totalSeats: 100,
        availableSeats: 100,
      },
    });
    pastSeededEventId = pastEvent.id;

    const upcomingFilterEvent = await prisma.event.create({
      data: {
        eventCode: `${TEST_CODE_PREFIX}MUSIC-01`,
        name: "Indie Jazz Night",
        venue: "Blue Note Lounge",
        category: "Music",
        dateTime: new Date(futureIso(10)),
        ticketPrice: 40,
        totalSeats: 80,
        availableSeats: 80,
      },
    });
    eventWithBookingId = upcomingFilterEvent.id;
  });

  afterAll(async () => {
    await prisma.booking.deleteMany({
      where: { event: { eventCode: { startsWith: TEST_CODE_PREFIX } } },
    });
    await prisma.event.deleteMany({
      where: { eventCode: { startsWith: TEST_CODE_PREFIX } },
    });
    await prisma.user.deleteMany({
      where: { email: { startsWith: TEST_EMAIL_PREFIX } },
    });
    await prisma.$disconnect();
  });

  describe("POST /api/events", () => {
    it("rejects unauthenticated requests with 401", async () => {
      const res = await request(app).post("/api/events").send({
        eventCode: `${TEST_CODE_PREFIX}UNAUTH`,
        name: "Unauth Event",
        venue: "Hall A",
        category: "Technology",
        dateTime: futureIso(5),
        ticketPrice: 75,
        totalSeats: 100,
      });

      expect(res.status).toBe(401);
    });

    it("rejects non-admin USER requests with 403", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventCode: `${TEST_CODE_PREFIX}FORBIDDEN`,
          name: "Forbidden Event",
          venue: "Hall A",
          category: "Technology",
          dateTime: futureIso(5),
          ticketPrice: 75,
          totalSeats: 100,
        });

      expect(res.status).toBe(403);
    });

    it("rejects past event dateTime with 400", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: `${TEST_CODE_PREFIX}PAST-NEW`,
          name: "Past Event",
          venue: "Hall A",
          category: "Technology",
          dateTime: pastIso(1),
          ticketPrice: 75,
          totalSeats: 100,
        });

      expect(res.status).toBe(400);
    });

    it("rejects invalid payload with 400", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: "",
          name: "Bad",
          ticketPrice: -10,
          totalSeats: -5,
        });

      expect(res.status).toBe(400);
    });

    it("creates an upcoming event for ADMIN and sets availableSeats = totalSeats", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: `${TEST_CODE_PREFIX}TECH-01`,
          name: "Node.js Summit",
          venue: "Grand Convention Center",
          category: "Technology",
          dateTime: futureIso(5),
          ticketPrice: 120,
          totalSeats: 150,
        });

      expect(res.status).toBe(201);
      expect(res.body.event).toBeDefined();
      expect(res.body.event.eventCode).toBe(`${TEST_CODE_PREFIX}TECH-01`);
      expect(res.body.event.totalSeats).toBe(150);
      expect(res.body.event.availableSeats).toBe(150);
      createdEventId = res.body.event.id;
    });

    it("rejects duplicate eventCode with 409", async () => {
      const res = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          eventCode: `${TEST_CODE_PREFIX}TECH-01`,
          name: "Duplicate Summit",
          venue: "Other Venue",
          category: "Technology",
          dateTime: futureIso(6),
          ticketPrice: 100,
          totalSeats: 50,
        });

      expect(res.status).toBe(409);
    });
  });

  describe("GET /api/events", () => {
    it("lists upcoming events and excludes past events", async () => {
      const res = await request(app).get("/api/events");

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.events)).toBe(true);
      const ids = res.body.events.map((e: { id: string }) => e.id);
      expect(ids).toContain(createdEventId);
      expect(ids).toContain(eventWithBookingId);
      expect(ids).not.toContain(pastSeededEventId);
    });

    it("filters by search (name or venue), category, date range, and price range", async () => {
      const searchRes = await request(app).get("/api/events?search=Convention");
      expect(searchRes.status).toBe(200);
      expect(searchRes.body.events.some((e: { id: string }) => e.id === createdEventId)).toBe(true);
      expect(searchRes.body.events.some((e: { id: string }) => e.id === eventWithBookingId)).toBe(
        false
      );

      const categoryRes = await request(app).get("/api/events?category=Music");
      expect(categoryRes.status).toBe(200);
      expect(categoryRes.body.events.every((e: { category: string }) => e.category === "Music")).toBe(
        true
      );

      const priceRes = await request(app).get("/api/events?minPrice=100&maxPrice=150");
      expect(priceRes.status).toBe(200);
      expect(priceRes.body.events.some((e: { id: string }) => e.id === createdEventId)).toBe(true);
      expect(priceRes.body.events.some((e: { id: string }) => e.id === eventWithBookingId)).toBe(
        false
      );

      const dateRes = await request(app).get(
        `/api/events?startDate=${encodeURIComponent(futureIso(8))}&endDate=${encodeURIComponent(
          futureIso(12)
        )}`
      );
      expect(dateRes.status).toBe(200);
      expect(dateRes.body.events.some((e: { id: string }) => e.id === eventWithBookingId)).toBe(
        true
      );
      expect(dateRes.body.events.some((e: { id: string }) => e.id === createdEventId)).toBe(false);
    });
  });

  describe("GET /api/events/:id", () => {
    it("returns event details for a valid id", async () => {
      const res = await request(app).get(`/api/events/${createdEventId}`);
      expect(res.status).toBe(200);
      expect(res.body.event.id).toBe(createdEventId);
      expect(res.body.event.name).toBe("Node.js Summit");
    });

    it("returns 404 when event does not exist", async () => {
      const res = await request(app).get("/api/events/00000000-0000-4000-8000-000000000000");
      expect(res.status).toBe(404);
    });
  });

  describe("PUT /api/events/:id", () => {
    it("rejects non-admin users with 403", async () => {
      const res = await request(app)
        .put(`/api/events/${createdEventId}`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ name: "Hacked Name" });

      expect(res.status).toBe(403);
    });

    it("updates event details and keeps availableSeats consistent", async () => {
      const res = await request(app)
        .put(`/api/events/${createdEventId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Node.js & TypeScript Summit",
          ticketPrice: 135,
          totalSeats: 170,
        });

      expect(res.status).toBe(200);
      expect(res.body.event.name).toBe("Node.js & TypeScript Summit");
      expect(Number(res.body.event.ticketPrice)).toBe(135);
      expect(res.body.event.totalSeats).toBe(170);
      expect(res.body.event.availableSeats).toBe(170);
    });

    it("rejects reducing totalSeats below already-booked seats with 400", async () => {
      // Simulate 5 booked seats on eventWithBookingId
      await prisma.booking.create({
        data: {
          userId,
          eventId: eventWithBookingId,
          tickets: 5,
          unitPrice: 40,
          totalPrice: 200,
        },
      });
      await prisma.event.update({
        where: { id: eventWithBookingId },
        data: { availableSeats: 75 },
      });

      const res = await request(app)
        .put(`/api/events/${eventWithBookingId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ totalSeats: 3 });

      expect(res.status).toBe(400);
    });
  });

  describe("POST /api/events/:id/seats", () => {
    it("rejects non-admin users with 403", async () => {
      const res = await request(app)
        .post(`/api/events/${createdEventId}/seats`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ additionalSeats: 10 });

      expect(res.status).toBe(403);
    });

    it("rejects non-positive seat counts with 400", async () => {
      const res = await request(app)
        .post(`/api/events/${createdEventId}/seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ additionalSeats: 0 });

      expect(res.status).toBe(400);
    });

    it("increases totalSeats and availableSeats equally for ADMIN", async () => {
      const res = await request(app)
        .post(`/api/events/${createdEventId}/seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ additionalSeats: 30 });

      expect(res.status).toBe(200);
      expect(res.body.event.totalSeats).toBe(200);
      expect(res.body.event.availableSeats).toBe(200);
    });
  });

  describe("DELETE /api/events/:id", () => {
    it("rejects non-admin users with 403", async () => {
      const res = await request(app)
        .delete(`/api/events/${createdEventId}`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(403);
    });

    it("restricts deletion with 409 when bookings exist for the event", async () => {
      const res = await request(app)
        .delete(`/api/events/${eventWithBookingId}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(409);
    });

    it("deletes an event that has no bookings", async () => {
      const res = await request(app)
        .delete(`/api/events/${createdEventId}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);

      const check = await request(app).get(`/api/events/${createdEventId}`);
      expect(check.status).toBe(404);
    });
  });
});
