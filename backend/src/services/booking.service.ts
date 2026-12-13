import { Booking, BookingStatus } from "../../generated/prisma/client.js";
import { prisma } from "../config/prisma.js";
import { AppError } from "../middleware/errorHandler.js";
import { CreateBookingInput } from "../validators/booking.validator.js";

const bookingEventSelect = {
  id: true,
  eventCode: true,
  name: true,
  venue: true,
  category: true,
  dateTime: true,
  ticketPrice: true,
  totalSeats: true,
  availableSeats: true,
} as const;

function assertEventNotStarted(dateTime: Date, message: string, now = new Date()): void {
  if (dateTime.getTime() <= now.getTime()) {
    throw new AppError(message, 400);
  }
}

export async function createBooking(
  userId: string,
  input: CreateBookingInput
): Promise<Booking> {
  return prisma.$transaction(async (tx) => {
    const event = await tx.event.findUnique({
      where: { id: input.eventId },
    });

    if (!event) {
      throw new AppError("Event not found.", 404);
    }

    const now = new Date();
    assertEventNotStarted(
      event.dateTime,
      "Cannot book tickets for a past or already-started event.",
      now
    );

    // Atomic conditional update prevents overbooking under concurrent requests
    const seatUpdate = await tx.event.updateMany({
      where: {
        id: input.eventId,
        availableSeats: { gte: input.tickets },
        dateTime: { gt: now },
      },
      data: {
        availableSeats: { decrement: input.tickets },
      },
    });

    if (seatUpdate.count === 0) {
      throw new AppError("Insufficient available seats for this event.", 409);
    }

    const unitPrice = event.ticketPrice;
    const totalPrice = event.ticketPrice.mul(input.tickets);

    return tx.booking.create({
      data: {
        userId,
        eventId: input.eventId,
        tickets: input.tickets,
        unitPrice,
        totalPrice,
        status: BookingStatus.CONFIRMED,
      },
    });
  });
}

export async function getUserBookings(userId: string) {
  return prisma.booking.findMany({
    where: { userId },
    include: {
      event: {
        select: bookingEventSelect,
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function cancelBooking(userId: string, bookingId: string): Promise<Booking> {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.booking.findUnique({
      where: { id: bookingId },
      include: {
        event: {
          select: {
            id: true,
            dateTime: true,
          },
        },
      },
    });

    if (!existing) {
      throw new AppError("Booking not found.", 404);
    }

    if (existing.userId !== userId) {
      throw new AppError("You are not authorized to cancel this booking.", 403);
    }

    if (existing.status === BookingStatus.CANCELLED) {
      throw new AppError("Booking is already cancelled.", 409);
    }

    assertEventNotStarted(
      existing.event.dateTime,
      "Cannot cancel booking after the event has started."
    );

    // Conditional status update ensures seats are restored at most once
    const updated = await tx.booking.updateMany({
      where: {
        id: bookingId,
        status: BookingStatus.CONFIRMED,
      },
      data: {
        status: BookingStatus.CANCELLED,
        cancelledAt: new Date(),
      },
    });

    if (updated.count === 0) {
      throw new AppError("Booking is already cancelled.", 409);
    }

    await tx.event.update({
      where: { id: existing.event.id },
      data: {
        availableSeats: { increment: existing.tickets },
      },
    });

    return tx.booking.findUniqueOrThrow({
      where: { id: bookingId },
    });
  });
}
