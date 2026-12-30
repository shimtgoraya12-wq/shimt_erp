// import express from "express";
// import mentorOrTeacherAuth from "../middlewares/mentorOrTeacherAuth.js";
// import studentAuth from "../middlewares/studentauth.js";
// import {
//   markAttendance,
//   getAttendanceByDate,
//   getAttendanceHistory,
//   getMyAttendanceRecord,
// } from "../controllers/attendance.js";

// const router = express.Router();

// router.post("/mark", mentorOrTeacherAuth, markAttendance);
// router.get("/", mentorOrTeacherAuth, getAttendanceByDate);
// router.get("/history", mentorOrTeacherAuth, getAttendanceHistory);

// router.get("/my", studentAuth, getMyAttendanceRecord);
// export default router;

import express from "express";
import mentorOrTeacherAuth from "../middlewares/mentorOrTeacherAuth.js";
import studentAuth from "../middlewares/studentauth.js";
import {
  markAttendance,
  getAttendanceByDate,
  getAttendanceHistory,
  getMyAttendanceRecord,
  getAvailablePeriods,
  getSectionAttendanceAnalytics,
} from "../controllers/attendance.js";

const router = express.Router();

router.post("/mark", mentorOrTeacherAuth, markAttendance);
router.get("/", mentorOrTeacherAuth, getAttendanceByDate);
router.get("/history", mentorOrTeacherAuth, getAttendanceHistory);
router.get("/periods", mentorOrTeacherAuth, getAvailablePeriods);
router.get("/analytics", mentorOrTeacherAuth, getSectionAttendanceAnalytics);

router.get("/my", studentAuth, getMyAttendanceRecord);

export default router;