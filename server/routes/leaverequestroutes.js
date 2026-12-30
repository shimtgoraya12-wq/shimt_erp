import express from "express";
import mentorOrTeacherAuth from "../middlewares/mentorOrTeacherAuth.js";
import studentAuth from "../middlewares/studentauth.js";
import {
  createLeaveRequest,
  getMyLeaveRequests,
  cancelLeaveRequest,
  getSectionLeaveRequests,
  reviewLeaveRequest,
  getMyPendingLeaveCount,
  getMentorPendingLeaveBySection,
} from "../controllers/leaverequest.js";

const router = express.Router();

// Student routes
router.post("/", studentAuth, createLeaveRequest);
router.get("/my", studentAuth, getMyLeaveRequests);
router.patch("/:id/cancel", studentAuth, cancelLeaveRequest);

// Mentor + teacher routes
router.get("/section", mentorOrTeacherAuth, getSectionLeaveRequests);
router.patch("/:id/review", mentorOrTeacherAuth, reviewLeaveRequest);
router.get("/pending-count", mentorOrTeacherAuth, getMyPendingLeaveCount);
router.get("/pending-count-by-section", mentorOrTeacherAuth, getMentorPendingLeaveBySection);
export default router;
