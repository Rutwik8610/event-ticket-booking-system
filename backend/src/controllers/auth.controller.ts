import { NextFunction, Request, Response } from "express";
import { ZodType } from "zod";
import { AppError } from "../middleware/errorHandler.js";
import { loginUser, registerUser } from "../services/auth.service.js";
import { loginSchema, registerSchema } from "../validators/auth.validator.js";

function parseBody<T>(schema: ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    throw new AppError(firstIssue?.message ?? "Invalid request payload.", 400);
  }
  return result.data;
}

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = parseBody(registerSchema, req.body);
    const user = await registerUser(input);
    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = parseBody(loginSchema, req.body);
    const result = await loginUser(input);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
