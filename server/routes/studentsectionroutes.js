import express from "express";
import mentorAuth from "../middlewares/mentorauth.js";
import mentorOrTeacherAuth from "../middlewares/mentorOrTeacherAuth.js";

import {
  assignStudents,
  getUnassignedStudents,
  getSectionStudents,
  getAssignedStudentIds,removeStudentFromSection
} from "../controllers/studentsection.js";

const router = express.Router();

router.post("/assign", mentorAuth, assignStudents);
router.get("/unassigned", mentorAuth, getUnassignedStudents);
router.get("/section/:id", mentorOrTeacherAuth, getSectionStudents);
router.get("/assigned-ids", mentorAuth, getAssignedStudentIds);
router.patch("/:id/remove", mentorAuth, removeStudentFromSection);

export default router;
