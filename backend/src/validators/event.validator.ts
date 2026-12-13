import { z } from "zod";

export const eventIdParamSchema = z.object({
  id: z.string().uuid("Invalid event ID."),
});

export const createEventSchema = z.object({
  eventCode: z.string().trim().min(1, "Event code is required."),
  name: z.string().trim().min(1, "Event name is required."),
  venue: z.string().trim().min(1, "Venue is required."),
  category: z.string().trim().min(1, "Category is required."),
  dateTime: z.coerce.date({ message: "Valid dateTime is required." }),
  ticketPrice: z.coerce.number().min(0, "Ticket price must be non-negative."),
  totalSeats: z.coerce.number().int().min(0, "Total seats must be a non-negative integer."),
});

export const updateEventSchema = createEventSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update.",
  });

export const addSeatsSchema = z.object({
  additionalSeats: z
    .coerce
    .number()
    .int("additionalSeats must be an integer.")
    .positive("additionalSeats must be a positive integer."),
});

export const listEventsQuerySchema = z.object({
  search: z.string().trim().optional(),
  category: z.string().trim().optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type ListEventsQuery = z.infer<typeof listEventsQuerySchema>;
