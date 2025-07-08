import { Router } from "express";
import {
  createTherapist,
  getTherapistsList,
  getTherapist,
  updateTherapistAvailability,
  getTherapistBookings
} from "../controllers/therapistController";

const router = Router();
router.post("/createDoctor", createTherapist);
router.get("/getTherapistsList", getTherapistsList);
router.get("/getTherapist/:id", getTherapist);
router.post("/updateTherapistAvailability/:id", updateTherapistAvailability);
router.get("/getTherapistBookings/:id", getTherapistBookings);
export default router;
