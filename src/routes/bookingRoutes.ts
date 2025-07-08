import { Router } from "express";
import { createBooking, listBookings, getBooking } from "../controllers/bookingController";

const router = Router();
router.post("/createBooking", createBooking);
router.get("/bookings", listBookings); // ?doctorId=... or ?customerId=...
router.get("/booking/:id", getBooking);
export default router;
