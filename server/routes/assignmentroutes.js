import express from "express";
import {
  submitAssignment,
  getAssignmentStatus,
  getSectionSubmissions,
  previewAssignmentSubmission,
} from "../controllers/assignment.js";
import { handleAssignmentUpload } from "../middlewares/uploadassignment.js";
import studentTeacherOrMentorAuth from "../middlewares/Studentteachermentorauth.js";

const router = express.Router();

// Auth applies to every assignment route — allows student, teacher and
// mentor tokens through; individual controllers still enforce which of
// those roles can hit which endpoint.
router.use(studentTeacherOrMentorAuth);

// Student: upload PDF for Assignment 1 or 2 (multipart/form-data, field "file")
router.post("/submit", handleAssignmentUpload, submitAssignment);

// Student: submitted/not-submitted state for both assignment numbers
router.get("/status", getAssignmentStatus);

// Teacher/Mentor: submissions for their own section + subject
router.get("/section-submissions", getSectionSubmissions);

// Student (own) / Teacher/Mentor (their section+subject): inline PDF preview
router.get("/:id/preview", previewAssignmentSubmission);

export default router;
