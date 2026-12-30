import express from "express";
import mentorOrTeacherAuth from "../middlewares/mentorOrTeacherAuth.js";
import studentAuth from "../middlewares/studentauth.js";
import {
  upsertSgpa,
  getSectionSgpa,
  getMySgpaRecord,
} from "../controllers/sgpa.js";

const router = express.Router();

router.post("/upsert", mentorOrTeacherAuth, upsertSgpa);
router.get("/", mentorOrTeacherAuth, getSectionSgpa);
router.get("/my", studentAuth, getMySgpaRecord);

export default router;
