import { Router } from "express";
import {
  cancelBooking,
  createBooking,
  listMyBookings,
} from "../controllers/booking.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticate);

router.post("/", createBooking);
router.get("/my", listMyBookings);
router.patch("/:id/cancel", cancelBooking);

export default router;
