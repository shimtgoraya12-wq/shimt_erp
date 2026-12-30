import express from "express";
import mentorAuth from "../middlewares/mentorauth.js";
import teacherAuth from "../middlewares/teacherauth.js";
import studentAuth from "../middlewares/studentauth.js";
import {
  upsertSlot,
  getSectionTimetable,
  deleteSlot,
  getTeacherTimetable,
  getTeacherAssignments,
  getMySectionTimetable,
} from "../controllers/timetable.js";

const router = express.Router();

router.post("/slot", mentorAuth, upsertSlot);
router.get("/section/:id", mentorAuth, getSectionTimetable);
router.delete("/slot/:id", mentorAuth, deleteSlot);
// Teacher: read-only view of their own lectures across all sections
router.get("/teacher-mine", teacherAuth, getTeacherTimetable);
router.get("/teacher-assignments", teacherAuth, getTeacherAssignments);

router.get("/student-mine", studentAuth, getMySectionTimetable);
export default router;
