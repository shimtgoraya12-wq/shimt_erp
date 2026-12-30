import express from "express";
import {
  createTeacher,
  getAllTeachers,
  getTeacherById,
} from "../controllers/teachercrud.js";
import adminAuth from "../middlewares/adminauth.js";
const router = express.Router();

router.post("/create", adminAuth, createTeacher);

router.get("/getteachers", adminAuth, getAllTeachers);

router.get("/:id", getTeacherById);

export default router;
