import { Event, Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../config/prisma.js";
import { AppError } from "../middleware/errorHandler.js";
import {
  CreateEventInput,
  ListEventsQuery,
  UpdateEventInput,
} from "../validators/event.validator.js";

function assertFutureDate(date: Date): void {
  if (date.getTime() <= Date.now()) {
    throw new AppError("Event dateTime must be in the future.", 400);
  }
}

export async function listUpcomingEvents(query: ListEventsQuery): Promise<Event[]> {
  const now = new Date();
  const effectiveStart =
    query.startDate && query.startDate.getTime() > now.getTime() ? query.startDate : now;

  const where: Prisma.EventWhereInput = {
    dateTime: {
      gte: effectiveStart,
      ...(query.endDate ? { lte: query.endDate } : {}),
    },
  };

  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: "insensitive" } },
      { venue: { contains: query.search, mode: "insensitive" } },
    ];
  }

  if (query.category) {
    where.category = { equals: query.category, mode: "insensitive" };
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    where.ticketPrice = {
      ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
      ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
    };
  }

  return prisma.event.findMany({
    where,
    orderBy: { dateTime: "asc" },
  });
}

export async function getEventById(id: string): Promise<Event> {
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) {
    throw new AppError("Event not found.", 404);
  }
  return event;
}

export async function createEvent(input: CreateEventInput): Promise<Event> {
  assertFutureDate(input.dateTime);

  const existing = await prisma.event.findUnique({
    where: { eventCode: input.eventCode },
    select: { id: true },
  });

  if (existing) {
    throw new AppError(`Event code "${input.eventCode}" already exists.`, 409);
  }

  return prisma.event.create({
    data: {
      eventCode: input.eventCode,
      name: input.name,
      venue: input.venue,
      category: input.category,
      dateTime: input.dateTime,
      ticketPrice: input.ticketPrice,
      totalSeats: input.totalSeats,
      availableSeats: input.totalSeats,
    },
  });
}

export async function updateEvent(id: string, input: UpdateEventInput): Promise<Event> {
  if (input.dateTime) {
    assertFutureDate(input.dateTime);
  }

  return prisma.$transaction(async (tx) => {
    const existing = await tx.event.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError("Event not found.", 404);
    }

    if (input.eventCode && input.eventCode !== existing.eventCode) {
      const codeTaken = await tx.event.findUnique({
        where: { eventCode: input.eventCode },
        select: { id: true },
      });
      if (codeTaken) {
        throw new AppError(`Event code "${input.eventCode}" already exists.`, 409);
      }
    }

    let nextAvailableSeats = existing.availableSeats;
    if (input.totalSeats !== undefined) {
      const bookedSeats = existing.totalSeats - existing.availableSeats;
      if (input.totalSeats < bookedSeats) {
        throw new AppError(
          `totalSeats (${input.totalSeats}) cannot be less than already booked seats (${bookedSeats}).`,
          400
        );
      }
      nextAvailableSeats = input.totalSeats - bookedSeats;
    }

    return tx.event.update({
      where: { id },
      data: {
        ...(input.eventCode !== undefined ? { eventCode: input.eventCode } : {}),
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.venue !== undefined ? { venue: input.venue } : {}),
        ...(input.category !== undefined ? { category: input.category } : {}),
        ...(input.dateTime !== undefined ? { dateTime: input.dateTime } : {}),
        ...(input.ticketPrice !== undefined ? { ticketPrice: input.ticketPrice } : {}),
        ...(input.totalSeats !== undefined
          ? { totalSeats: input.totalSeats, availableSeats: nextAvailableSeats }
          : {}),
      },
    });
  });
}

export async function deleteEvent(id: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const existing = await tx.event.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      throw new AppError("Event not found.", 404);
    }

    const bookingCount = await tx.booking.count({
      where: { eventId: id },
    });

    if (bookingCount > 0) {
      throw new AppError("Cannot delete event because bookings already exist for it.", 409);
    }

    await tx.event.delete({ where: { id } });
  });
}

export async function addSeatsToEvent(id: string, additionalSeats: number): Promise<Event> {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.event.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      throw new AppError("Event not found.", 404);
    }

    return tx.event.update({
      where: { id },
      data: {
        totalSeats: { increment: additionalSeats },
        availableSeats: { increment: additionalSeats },
      },
    });
  });
}
