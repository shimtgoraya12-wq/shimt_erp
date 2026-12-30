import express from "express";
import mentorOrTeacherAuth from "../middlewares/mentorOrTeacherAuth.js";
import studentAuth from "../middlewares/studentauth.js";
import {
  upsertMarks,
  getSectionSubjectMarks,
  getStudentMarksRecord,
  getMyMarksRecord
} from "../controllers/marks.js";

const router = express.Router();

router.post("/upsert", mentorOrTeacherAuth, upsertMarks);
router.get("/", mentorOrTeacherAuth, getSectionSubjectMarks);
router.get("/student/:studentId", mentorOrTeacherAuth, getStudentMarksRecord);

router.get("/my", studentAuth, getMyMarksRecord);
export default router;
