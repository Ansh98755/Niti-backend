import { Router } from "express";
import {
  createBooking,
  finishBooking,
  getBooking,
  createBooking2,
  getBookingCondition,
  updateBookings,
} from "../controllers/bookingController";

const router = Router();
router.post("/createBooking", createBooking);
router.post("/createBooking2", createBooking2);
router.post("/getBookingCondition", getBookingCondition);
router.get("/finishBooking/:id", finishBooking);
router.get("/getBooking/:id", getBooking);
router.post("/updateBooking", updateBookings);
export default router;
