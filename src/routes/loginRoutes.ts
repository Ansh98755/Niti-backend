import { Router } from "express";
import {
  userLogin,
  therapistLogin,
  verifyOtp,
} from "../controllers/loginController";

const router = Router();
router.post("/userLogin", userLogin);
router.post("/therapistLogin", therapistLogin);
router.post("/userVerifyOtp", verifyOtp);
export default router;
