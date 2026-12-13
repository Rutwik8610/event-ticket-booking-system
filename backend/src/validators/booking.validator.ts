import { z } from "zod";

export const createBookingSchema = z.object({
  eventId: z.string().uuid("Invalid event ID."),
  tickets: z
    .number({ message: "tickets must be a number." })
    .int("tickets must be an integer.")
    .min(1, "tickets must be at least 1."),
});

export const bookingIdParamSchema = z.object({
  id: z.string().uuid("Invalid booking ID."),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
