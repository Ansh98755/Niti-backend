import { Router } from "express";
import {
  userLogin,
  therapistLogin,
  verifyOtp,
  CreateUserProfile,
} from "../controllers/loginController";

const router = Router();
router.post("/userLogin", userLogin);
router.post("/therapistLogin", therapistLogin);
router.post("/userVerifyOtp", verifyOtp);
router.post("/CreateUserProfile", CreateUserProfile);
export default router;
