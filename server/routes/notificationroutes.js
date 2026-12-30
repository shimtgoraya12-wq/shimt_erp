import express from "express";
import adminAuth from "../middlewares/adminauth.js";
import studentAuth from "../middlewares/studentauth.js";
import documentUpload from "../middlewares/documentupload.js";
import {
  createNotification,
  getNotifications,
  updateNotificationStatus,
  deleteNotification,
  getActiveNotifications,
} from "../controllers/notification.js";

const router = express.Router();

router.post(
  "/create",
  adminAuth,
  documentUpload.array("files", 10),
  createNotification,
);
router.get("/all", adminAuth, getNotifications);
router.patch("/:id/status", adminAuth, updateNotificationStatus);
router.delete("/:id", adminAuth, deleteNotification);

router.get("/active", studentAuth, getActiveNotifications);

export default router;
