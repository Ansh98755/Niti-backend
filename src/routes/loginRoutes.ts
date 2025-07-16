import { Router } from "express";
import { userLogin, therapistLogin, userVerifyOtp } from "../controllers/loginController";

const router = Router();
router.post("/userLogin", userLogin);
router.post("/therapistLogin", therapistLogin);
router.post("/userVerifyOtp", userVerifyOtp);
export default router;
