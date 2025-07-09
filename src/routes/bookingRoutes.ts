import { Router } from "express";
import { createBooking, finishBooking, getBooking } from "../controllers/bookingController";

const router = Router();
router.post("/createBooking", createBooking);
router.get("/finishBooking/:id", finishBooking);
router.get("/getBooking/:id", getBooking);
export default router;
