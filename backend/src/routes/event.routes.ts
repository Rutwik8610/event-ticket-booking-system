import { Router } from "express";
import { Role } from "../../generated/prisma/client.js";
import {
  addSeats,
  createEvent,
  deleteEvent,
  getEvent,
  listEvents,
  updateEvent,
} from "../controllers/event.controller.js";
import { authenticate, requireRole } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", listEvents);
router.get("/:id", getEvent);

router.post("/", authenticate, requireRole(Role.ADMIN), createEvent);
router.put("/:id", authenticate, requireRole(Role.ADMIN), updateEvent);
router.delete("/:id", authenticate, requireRole(Role.ADMIN), deleteEvent);
router.post("/:id/seats", authenticate, requireRole(Role.ADMIN), addSeats);

export default router;
