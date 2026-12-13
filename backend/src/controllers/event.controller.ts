import { NextFunction, Request, Response } from "express";
import {
  addSeatsToEvent,
  createEvent as createEventService,
  deleteEvent as deleteEventService,
  getEventById,
  listUpcomingEvents,
  updateEvent as updateEventService,
} from "../services/event.service.js";
import { parseWithSchema } from "../utils/validation.js";
import {
  addSeatsSchema,
  createEventSchema,
  eventIdParamSchema,
  listEventsQuerySchema,
  updateEventSchema,
} from "../validators/event.validator.js";

export async function listEvents(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = parseWithSchema(listEventsQuerySchema, req.query);
    const events = await listUpcomingEvents(query);
    res.status(200).json({ events });
  } catch (err) {
    next(err);
  }
}

export async function getEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = parseWithSchema(eventIdParamSchema, req.params);
    const event = await getEventById(id);
    res.status(200).json({ event });
  } catch (err) {
    next(err);
  }
}

export async function createEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = parseWithSchema(createEventSchema, req.body);
    const event = await createEventService(input);
    res.status(201).json({ event });
  } catch (err) {
    next(err);
  }
}

export async function updateEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = parseWithSchema(eventIdParamSchema, req.params);
    const input = parseWithSchema(updateEventSchema, req.body);
    const event = await updateEventService(id, input);
    res.status(200).json({ event });
  } catch (err) {
    next(err);
  }
}

export async function deleteEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = parseWithSchema(eventIdParamSchema, req.params);
    await deleteEventService(id);
    res.status(200).json({ message: "Event deleted successfully." });
  } catch (err) {
    next(err);
  }
}

export async function addSeats(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = parseWithSchema(eventIdParamSchema, req.params);
    const { additionalSeats } = parseWithSchema(addSeatsSchema, req.body);
    const event = await addSeatsToEvent(id, additionalSeats);
    res.status(200).json({ event });
  } catch (err) {
    next(err);
  }
}
