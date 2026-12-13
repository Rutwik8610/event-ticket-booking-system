import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { Role } from "../../generated/prisma/client.js";
import { env } from "../config/env.js";
import { AppError } from "./errorHandler.js";

export interface AuthUserPayload {
  id: string;
  email: string;
  role: Role;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUserPayload;
}

interface TokenClaims extends JwtPayload {
  sub?: string;
  email?: string;
  role?: Role;
}

export function authenticate(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    next(new AppError("Authentication required.", 401));
    return;
  }

  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    next(new AppError("Authentication required.", 401));
    return;
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as TokenClaims;
    if (!decoded.sub || !decoded.email || !decoded.role) {
      next(new AppError("Invalid authentication token.", 401));
      return;
    }

    req.user = {
      id: decoded.sub,
      email: decoded.email,
      role: decoded.role,
    };
    next();
  } catch {
    next(new AppError("Invalid or expired authentication token.", 401));
  }
}

export function requireRole(...allowedRoles: Role[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError("Authentication required.", 401));
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      next(new AppError("Insufficient permissions.", 403));
      return;
    }
    next();
  };
}
