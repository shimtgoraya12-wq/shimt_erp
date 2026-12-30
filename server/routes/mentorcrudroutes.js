import express from "express";
import {
  createMentor,
  getAllMentors,
  getMentorById,
} from "../controllers/mentorcrud.js";
import adminAuth from "../middlewares/adminauth.js";
const router = express.Router();

router.post("/create", adminAuth, createMentor);

router.get("/getmentors", adminAuth, getAllMentors);

router.get("/:id", getMentorById);

export default router;
