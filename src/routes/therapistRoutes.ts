import { Router } from "express";
import {
  getTherapistsList,
  getTherapist,
  updateTherapistAvailability,
  getTherapistBookings,
  createTherapistProfile,
  getWorkingDays,
  getTherapistTable,
} from "../controllers/therapistController";

const router = Router();
router.post("/createTherapist", createTherapistProfile);
router.get("/getTherapistsList", getTherapistsList);
router.get("/getTherapist/:id", getTherapist);
router.post("/updateAvailability/:id", updateTherapistAvailability);
router.get("/getTherapistBookings/:id", getTherapistBookings);
router.get("/getWorkingDays/:id", getWorkingDays);
router.get("/getTherapistTable", getTherapistTable);
export default router;
