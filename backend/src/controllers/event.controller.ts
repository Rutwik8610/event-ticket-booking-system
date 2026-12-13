import { NextFunction, Request, Response } from "express";
import { ZodType } from "zod";
import { AppError } from "../middleware/errorHandler.js";
import {
  addSeatsToEvent,
  createEvent as createEventService,
  deleteEvent as deleteEventService,
  getEventById,
  listUpcomingEvents,
  updateEvent as updateEventService,
} from "../services/event.service.js";
import {
  addSeatsSchema,
  createEventSchema,
  eventIdParamSchema,
  listEventsQuerySchema,
  updateEventSchema,
} from "../validators/event.validator.js";

function parseSchema<T>(schema: ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    throw new AppError(firstIssue?.message ?? "Invalid request data.", 400);
  }
  return result.data;
}

export async function listEvents(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = parseSchema(listEventsQuerySchema, req.query);
    const events = await listUpcomingEvents(query);
    res.status(200).json({ events });
  } catch (err) {
    next(err);
  }
}

export async function getEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = parseSchema(eventIdParamSchema, req.params);
    const event = await getEventById(id);
    res.status(200).json({ event });
  } catch (err) {
    next(err);
  }
}

export async function createEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = parseSchema(createEventSchema, req.body);
    const event = await createEventService(input);
    res.status(201).json({ event });
  } catch (err) {
    next(err);
  }
}

export async function updateEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = parseSchema(eventIdParamSchema, req.params);
    const input = parseSchema(updateEventSchema, req.body);
    const event = await updateEventService(id, input);
    res.status(200).json({ event });
  } catch (err) {
    next(err);
  }
}

export async function deleteEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = parseSchema(eventIdParamSchema, req.params);
    await deleteEventService(id);
    res.status(200).json({ message: "Event deleted successfully." });
  } catch (err) {
    next(err);
  }
}

export async function addSeats(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = parseSchema(eventIdParamSchema, req.params);
    const { additionalSeats } = parseSchema(addSeatsSchema, req.body);
    const event = await addSeatsToEvent(id, additionalSeats);
    res.status(200).json({ event });
  } catch (err) {
    next(err);
  }
}
