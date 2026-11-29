import { Router } from "express";
import { bookingController } from "./booking.controller";
import authMiddleware from "../../middleware/authMiddleware";
import verifyUserRole from "../../middleware/verifyUserRole";

const eventBookRoute = Router();

eventBookRoute.post(
  "/",
  authMiddleware,
  verifyUserRole("attendee", "organizer"),
  bookingController.eventBook,
);

export default eventBookRoute;
