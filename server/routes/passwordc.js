// routes/passwordRoutes.js
import express from "express";
import {
  sendForgotPasswordOtp,
  verifyForgotPasswordOtpAndResetPassword,
  sendUpdatePasswordOtp,
  verifyUpdatePasswordOtpAndUpdatePassword,
} from "../controllers/passwordc.js";

const router = express.Router();

router.post("/forgot-password/send-otp", sendForgotPasswordOtp);
router.post(
  "/forgot-password/verify-otp",
  verifyForgotPasswordOtpAndResetPassword,
);

router.post("/update-password/send-otp", sendUpdatePasswordOtp);
router.post(
  "/update-password/verify-otp",
  verifyUpdatePasswordOtpAndUpdatePassword,
);

export default router;
