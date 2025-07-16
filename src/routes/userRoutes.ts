import { Router } from "express";
import {
    createUser,
    getUser,
    getUserBookings,
    updateProfile,
    updateFeeling
} from "../controllers/userController";

const router = Router();
router.post("/createUser", createUser);
router.get("/getUser/:userId", getUser);
router.get("/getUserBookings/:userId", getUserBookings);
router.post("/updateProfile/:userId", updateProfile);
router.post("/updateFeeling/:userId", updateFeeling);
export default router;
