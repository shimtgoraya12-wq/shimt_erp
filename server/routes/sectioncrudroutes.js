import express from "express";
import adminAuth from "../middlewares/adminauth.js";
import mentorAuth from "../middlewares/mentorauth.js";
import {
  createSection,
  getSections,
  updateSectionStatus,
  getMentorSections,
  promoteSemester,
} from "../controllers/sectioncrud.js";

const router = express.Router();

router.post("/create", adminAuth, createSection);

router.get("/all", adminAuth, getSections);

router.patch("/:id/status", adminAuth, updateSectionStatus);

router.get("/mine", mentorAuth, getMentorSections);
router.patch("/:id/promote", mentorAuth, promoteSemester);

export default router;
