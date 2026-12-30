import express from "express";
import teacherAuth from "../middlewares/teacherauth.js";
import studentAuth from "../middlewares/studentauth.js";
import upload from "../middlewares/upload.js";
import {
  uploadContent,
  getSectionContent,
  deleteContent,
  getMySectionContent,
} from "../controllers/content.js";

const router = express.Router();

router.post("/upload", teacherAuth, upload.single("file"), uploadContent);
router.get("/section/:id", teacherAuth, getSectionContent);
router.delete("/:id", teacherAuth, deleteContent);

router.get("/my", studentAuth, getMySectionContent);

export default router;
