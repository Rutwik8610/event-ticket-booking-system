import bcrypt from "bcrypt";
import request from "supertest";
import { Role } from "../generated/prisma/client.js";
import { app } from "../src/app.js";
import { prisma } from "../src/config/prisma.js";

const TEST_EMAIL_PREFIX = "tdd-bookings-";
const TEST_CODE_PREFIX = "TDD-BKG-";
const USER_A_EMAIL = `${TEST_EMAIL_PREFIX}usera@example.com`;
const USER_B_EMAIL = `${TEST_EMAIL_PREFIX}userb@example.com`;
const PASSWORD = "StrongPassword123!";

const futureDate = (days: number): Date =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000);

const pastDate = (daysAgo: number): Date =>
  new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

describe("Booking APIs (TDD)", () => {
  let userAToken = "";
  let userBToken = "";
  let userAId = "";
  let userBId = "";
  let upcomingEventId = "";
  let limitedEventId = "";
  let pastEventId = "";
  let bookingIdToCancel = "";
  let pastEventBookingId = "";

  beforeAll(async () => {
    await prisma.booking.deleteMany({
      where: {
        OR: [
          { event: { eventCode: { startsWith: TEST_CODE_PREFIX } } },
          { user: { email: { startsWith: TEST_EMAIL_PREFIX } } },
        ],
      },
    });
    await prisma.event.deleteMany({
      where: { eventCode: { startsWith: TEST_CODE_PREFIX } },
    });
    await prisma.user.deleteMany({
      where: { email: { startsWith: TEST_EMAIL_PREFIX } },
    });

    const passwordHash = await bcrypt.hash(PASSWORD, 10);
    const userA = await prisma.user.create({
      data: {
        name: "Booking User A",
        email: USER_A_EMAIL,
        passwordHash,
        role: Role.USER,
      },
    });
    const userB = await prisma.user.create({
      data: {
        name: "Booking User B",
        email: USER_B_EMAIL,
        passwordHash,
        role: Role.USER,
      },
    });
    userAId = userA.id;
    userBId = userB.id;

    const loginA = await request(app).post("/api/auth/login").send({
      email: USER_A_EMAIL,
      password: PASSWORD,
    });
    userAToken = loginA.body.token;

    const loginB = await request(app).post("/api/auth/login").send({
      email: USER_B_EMAIL,
      password: PASSWORD,
    });
    userBToken = loginB.body.token;

    const upcomingEvent = await prisma.event.create({
      data: {
        eventCode: `${TEST_CODE_PREFIX}UPCOMING-01`,
        name: "Summer Symphony",
        venue: "Symphony Hall",
        category: "Music",
        dateTime: futureDate(7),
        ticketPrice: 75.5,
        totalSeats: 20,
        availableSeats: 20,
      },
    });
    upcomingEventId = upcomingEvent.id;

    const limitedEvent = await prisma.event.create({
      data: {
        eventCode: `${TEST_CODE_PREFIX}LIMITED-01`,
        name: "Exclusive Workshop",
        venue: "Studio 4",
        category: "Technology",
        dateTime: futureDate(10),
        ticketPrice: 50,
        totalSeats: 3,
        availableSeats: 3,
      },
    });
    limitedEventId = limitedEvent.id;

    const pastEvent = await prisma.event.create({
      data: {
        eventCode: `${TEST_CODE_PREFIX}PAST-01`,
        name: "Started Meetup",
        venue: "Old Venue",
        category: "Business",
        dateTime: pastDate(1),
        ticketPrice: 25,
        totalSeats: 50,
        availableSeats: 48,
      },
    });
    pastEventId = pastEvent.id;

    // Seed a booking on the past event to test cancellation after event start
    const pastBooking = await prisma.booking.create({
      data: {
        userId: userAId,
        eventId: pastEventId,
        tickets: 2,
        unitPrice: 25,
        totalPrice: 50,
      },
    });
    pastEventBookingId = pastBooking.id;

    // Seed a booking for User B to verify GET /api/bookings/my isolation
    await prisma.booking.create({
      data: {
        userId: userBId,
        eventId: upcomingEventId,
        tickets: 1,
        unitPrice: 75.5,
        totalPrice: 75.5,
      },
    });
    await prisma.event.update({
      where: { id: upcomingEventId },
      data: { availableSeats: 19 },
    });
  });

  afterAll(async () => {
    await prisma.booking.deleteMany({
      where: {
        OR: [
          { event: { eventCode: { startsWith: TEST_CODE_PREFIX } } },
          { user: { email: { startsWith: TEST_EMAIL_PREFIX } } },
        ],
      },
    });
    await prisma.event.deleteMany({
      where: { eventCode: { startsWith: TEST_CODE_PREFIX } },
    });
    await prisma.user.deleteMany({
      where: { email: { startsWith: TEST_EMAIL_PREFIX } },
    });
    await prisma.$disconnect();
  });

  describe("POST /api/bookings", () => {
    it("rejects unauthenticated requests with 401", async () => {
      const res = await request(app).post("/api/bookings").send({
        eventId: upcomingEventId,
        tickets: 2,
      });

      expect(res.status).toBe(401);
    });

    it("rejects invalid ticket quantities (<= 0 or non-integer) with 400", async () => {
      const zeroRes = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userAToken}`)
        .send({ eventId: upcomingEventId, tickets: 0 });
      expect(zeroRes.status).toBe(400);

      const floatRes = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userAToken}`)
        .send({ eventId: upcomingEventId, tickets: 1.5 });
      expect(floatRes.status).toBe(400);
    });

    it("rejects booking for past or already-started events with 400", async () => {
      const res = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userAToken}`)
        .send({ eventId: pastEventId, tickets: 1 });

      expect(res.status).toBe(400);
    });

    it("rejects booking when requested tickets exceed available seats", async () => {
      const res = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userAToken}`)
        .send({ eventId: upcomingEventId, tickets: 25 });

      expect(res.status).toBe(409);
    });

    it("creates a CONFIRMED booking, calculates totalPrice, and decrements availableSeats", async () => {
      const res = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userAToken}`)
        .send({ eventId: upcomingEventId, tickets: 3 });

      expect(res.status).toBe(201);
      expect(res.body.booking).toBeDefined();
      expect(res.body.booking.userId).toBe(userAId);
      expect(res.body.booking.eventId).toBe(upcomingEventId);
      expect(res.body.booking.tickets).toBe(3);
      expect(Number(res.body.booking.unitPrice)).toBe(75.5);
      expect(Number(res.body.booking.totalPrice)).toBe(226.5);
      expect(res.body.booking.status).toBe("CONFIRMED");

      bookingIdToCancel = res.body.booking.id;

      const updatedEvent = await prisma.event.findUnique({ where: { id: upcomingEventId } });
      expect(updatedEvent?.availableSeats).toBe(16);
    });

    it("prevents overbooking under concurrent booking requests", async () => {
      // limitedEventId has 3 available seats; 5 concurrent requests for 2 seats each
      // should allow at most 1 request to succeed (leaving 1 seat) and reject the other 4.
      const requests = Array.from({ length: 5 }, () =>
        request(app)
          .post("/api/bookings")
          .set("Authorization", `Bearer ${userAToken}`)
          .send({ eventId: limitedEventId, tickets: 2 })
      );

      const responses = await Promise.all(requests);
      const successes = responses.filter((r) => r.status === 201);
      const conflicts = responses.filter((r) => r.status === 409);

      expect(successes.length).toBe(1);
      expect(conflicts.length).toBe(4);

      const eventAfter = await prisma.event.findUnique({ where: { id: limitedEventId } });
      expect(eventAfter?.availableSeats).toBe(1);
    });
  });

  describe("GET /api/bookings/my", () => {
    it("rejects unauthenticated requests with 401", async () => {
      const res = await request(app).get("/api/bookings/my");
      expect(res.status).toBe(401);
    });

    it("returns only the authenticated user's bookings with event details", async () => {
      const res = await request(app)
        .get("/api/bookings/my")
        .set("Authorization", `Bearer ${userAToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.bookings)).toBe(true);
      expect(res.body.bookings.length).toBeGreaterThanOrEqual(2);
      expect(res.body.bookings.every((b: { userId: string }) => b.userId === userAId)).toBe(true);
      expect(res.body.bookings[0].event).toBeDefined();
      expect(res.body.bookings[0].event.name).toBeDefined();
    });
  });

  describe("PATCH /api/bookings/:id/cancel", () => {
    it("rejects cancellation by a different user with 403", async () => {
      const res = await request(app)
        .patch(`/api/bookings/${bookingIdToCancel}/cancel`)
        .set("Authorization", `Bearer ${userBToken}`);

      expect(res.status).toBe(403);
    });

    it("rejects cancellation after the event has started with 400", async () => {
      const res = await request(app)
        .patch(`/api/bookings/${pastEventBookingId}/cancel`)
        .set("Authorization", `Bearer ${userAToken}`);

      expect(res.status).toBe(400);
    });

    it("cancels an eligible booking, sets cancelledAt, and restores availableSeats", async () => {
      const res = await request(app)
        .patch(`/api/bookings/${bookingIdToCancel}/cancel`)
        .set("Authorization", `Bearer ${userAToken}`);

      expect(res.status).toBe(200);
      expect(res.body.booking.status).toBe("CANCELLED");
      expect(res.body.booking.cancelledAt).not.toBeNull();

      const eventAfter = await prisma.event.findUnique({ where: { id: upcomingEventId } });
      expect(eventAfter?.availableSeats).toBe(19);
    });

    it("rejects duplicate cancellation with 409 and does not restore seats twice", async () => {
      const res = await request(app)
        .patch(`/api/bookings/${bookingIdToCancel}/cancel`)
        .set("Authorization", `Bearer ${userAToken}`);

      expect(res.status).toBe(409);

      const eventAfter = await prisma.event.findUnique({ where: { id: upcomingEventId } });
      expect(eventAfter?.availableSeats).toBe(19);
    });
  });
});
