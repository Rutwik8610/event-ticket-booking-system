import { NextFunction, Request, Response } from "express";
import { loginUser, registerUser } from "../services/auth.service.js";
import { parseWithSchema } from "../utils/validation.js";
import { loginSchema, registerSchema } from "../validators/auth.validator.js";

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = parseWithSchema(registerSchema, req.body);
    const user = await registerUser(input);
    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = parseWithSchema(loginSchema, req.body);
    const result = await loginUser(input);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
