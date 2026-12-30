import express from "express";
import adminAuth from "../middlewares/adminauth.js";
import studentAuth from "../middlewares/studentauth.js";
import imageUpload from "../middlewares/imageupload.js";
import {
  createAlumni,
  getAlumni,
  updateAlumniStatus,
  deleteAlumni,
  getPublicAlumni,
} from "../controllers/alumni.js";

const router = express.Router();

router.post("/create", adminAuth, imageUpload.single("photo"), createAlumni);
router.get("/all", adminAuth, getAlumni);
router.patch("/:id/status", adminAuth, updateAlumniStatus);
router.delete("/:id", adminAuth, deleteAlumni);

router.get("/public", studentAuth, getPublicAlumni);

export default router;
