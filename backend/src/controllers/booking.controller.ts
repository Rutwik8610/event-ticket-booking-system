import { NextFunction, Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth.middleware.js";
import { AppError } from "../middleware/errorHandler.js";
import {
  cancelBooking as cancelBookingService,
  createBooking as createBookingService,
  getUserBookings,
} from "../services/booking.service.js";
import { parseWithSchema } from "../utils/validation.js";
import {
  bookingIdParamSchema,
  createBookingSchema,
} from "../validators/booking.validator.js";

function requireUserId(req: AuthenticatedRequest): string {
  if (!req.user?.id) {
    throw new AppError("Authentication required.", 401);
  }
  return req.user.id;
}

export async function createBooking(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    const input = parseWithSchema(createBookingSchema, req.body);
    const booking = await createBookingService(userId, input);
    res.status(201).json({ booking });
  } catch (err) {
    next(err);
  }
}

export async function listMyBookings(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    const bookings = await getUserBookings(userId);
    res.status(200).json({ bookings });
  } catch (err) {
    next(err);
  }
}

export async function cancelBooking(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = requireUserId(req);
    const { id } = parseWithSchema(bookingIdParamSchema, req.params);
    const booking = await cancelBookingService(userId, id);
    res.status(200).json({ booking });
  } catch (err) {
    next(err);
  }
}
