import { Router } from "express";
import {
  userLogin,
  therapistLogin,
  verifyOtp,
    // CreateUserProfile,
  verificationProcess,
} from "../controllers/loginController";
import { userLogout } from "../controllers/loginController";

import { createTherapistProfile } from "../controllers/therapistController";

const router = Router();
router.post("/userLogin", userLogin);
router.post("/userLogout", userLogout);
router.post("/therapistLogin", therapistLogin);
router.post("/userVerifyOtp", verifyOtp);
// router.post("/CreateUserProfile", CreateUserProfile);
router.post("/createTherapistProfile", createTherapistProfile);
router.post("/verificationProcess", verificationProcess);
export default router;
