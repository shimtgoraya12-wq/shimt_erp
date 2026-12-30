import express from "express";
import studentAuth from "../middlewares/studentauth.js";
import imageUpload from "../middlewares/imageupload.js";
import {
  getMyFullProfile,
  updateMyProfile,
  updateMyProfileImage,
} from "../controllers/studentcrud.js";

const router = express.Router();

router.get("/me", studentAuth, getMyFullProfile);
router.patch("/me", studentAuth, updateMyProfile);
router.patch(
  "/me/image",
  studentAuth,
  imageUpload.single("image"),
  updateMyProfileImage,
);

export default router;
