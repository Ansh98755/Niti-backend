import { Router } from "express";
import { createBooking, finishBooking } from "../controllers/bookingController";

const router = Router();
router.post("/createBooking", createBooking);
router.get("/finishBooking/:id", finishBooking);
export default router;
