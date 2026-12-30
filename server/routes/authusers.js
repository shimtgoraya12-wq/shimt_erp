import express from "express";
import {
  createUser,
  getUsers,
  updateUserStatus,
  getMyProfile,
  getAdminStats,
} from "../controllers/authusers.js";
import adminAuth from "../middlewares/adminauth.js";
// import adminOrMentorAuth from "../middlewares/adminormentorauth.js";
import studentAuth from "../middlewares/studentauth.js";
import mentorOrTeacherAuth from "../middlewares/mentorOrTeacherAuth.js";
import adminOrMentorOrAccountantAuth from "../middlewares/adminOrMentorOrAccountantAuth.js";
const router = express.Router();

// Create User
router.post("/create", adminAuth, createUser);

// Get All Users 
router.get("/allusers", adminOrMentorOrAccountantAuth, getUsers);

// Activate / Deactivate User
router.patch("/:id/status", adminAuth, updateUserStatus);

router.get("/me", studentAuth, getMyProfile);

router.get("/foradmin", adminAuth, getMyProfile);

router.get("/me/staff", mentorOrTeacherAuth, getMyProfile);

router.get("/stats", adminAuth, getAdminStats);

export default router;
