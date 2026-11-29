import { Router } from "express";
import { bookingController } from "./booking.controller";
import authMiddleware from "../../middleware/authMiddleware";
import verifyUserRole from "../../middleware/verifyUserRole";

const eventBookRoute = Router();

eventBookRoute.get("/", authMiddleware, bookingController.getAllEventBook);

eventBookRoute.post(
  "/",
  authMiddleware,
  verifyUserRole("attendee", "organizer"),
  bookingController.eventBook,
);

eventBookRoute.patch(
  "/:id/cancel",
  authMiddleware,
  bookingController.cancelBook,
);

export default eventBookRoute;
