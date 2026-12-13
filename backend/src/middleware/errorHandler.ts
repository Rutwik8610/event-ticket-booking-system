import { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";

export class AppError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.name = "AppError";
  }
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const message =
    err instanceof Error ? err.message : "An unexpected internal server error occurred.";

  if (statusCode >= 500 && env.NODE_ENV !== "test") {
    console.error("[Error]", err);
  }

  res.status(statusCode).json({
    status: "error",
    message,
  });
}
