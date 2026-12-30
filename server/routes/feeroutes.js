import express from "express";
import accountantAuth from "../middlewares/accountantauth.js";
import adminOrAccountantAuth from "../middlewares/adminoraccountant.js";
import {
  createFeeStructure,
  getStudentFees,
  updateFeeAmount,
  payFee,
  getMyFees,
  createRazorpayOrder,
  verifyRazorpayPayment,
  getFeeAnalytics,
} from "../controllers/fee.js";
import studentAuth from "../middlewares/studentauth.js";

const router = express.Router();

router.post("/create", accountantAuth, createFeeStructure);
router.get("/student/:studentId", accountantAuth, getStudentFees);
router.patch("/:id/amount", accountantAuth, updateFeeAmount);
router.patch("/:id/pay", accountantAuth, payFee);



// Student
router.get("/my", studentAuth, getMyFees);
router.post("/:id/razorpay/order", studentAuth, createRazorpayOrder);
router.post("/razorpay/verify", studentAuth, verifyRazorpayPayment);

router.get("/analytics",adminOrAccountantAuth, getFeeAnalytics);

export default router;
