import { ZodType } from "zod";
import { AppError } from "../middleware/errorHandler.js";

/**
 * Validates unknown request data against a Zod schema and throws a 400 AppError
 * with the first validation issue message on failure.
 */
export function parseWithSchema<T>(schema: ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    throw new AppError(firstIssue?.message ?? "Invalid request data.", 400);
  }
  return result.data;
}
