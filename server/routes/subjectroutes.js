import express from "express";
//import adminAuth from "../middlewares/adminauth.js";
import adminOrMentorAuth from "../middlewares/adminormentorauth.js";
import {
  createSubject,
  getSubjects,
  updateSubjectStatus,
} from "../controllers/subject.js";

const router = express.Router();

router.post("/create", adminOrMentorAuth, createSubject);

// Mentor needs read access too — to populate the timetable's subject dropdown
router.get("/all", adminOrMentorAuth, getSubjects);

router.patch("/:id/status", adminOrMentorAuth, updateSubjectStatus);

export default router;
