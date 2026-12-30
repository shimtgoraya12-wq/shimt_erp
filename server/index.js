import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import compression from "compression";
import helmet from "helmet";
import morgan from "morgan";
import authUsersRoutes from "./routes/authusers.js";
import globalRateLimit from "./middlewares/globalratelimit.js";
import studentRoutes from "./routes/studentcrudroutes.js";
import teacherRoutes from "./routes/teachercrudroutes.js";
import mentorRoutes from "./routes/mentorcrudroutes.js";
import accountantRoutes from "./routes/accountantcrudroutes.js";
import passwordRoutes from "./routes/passwordc.js";
import authRoutes from "./routes/authlogin.js";
import adminRoutes from "./routes/admincrud.js";
import sectionRoutes from "./routes/sectioncrudroutes.js";
import studentSectionRoutes from "./routes/studentsectionroutes.js";
import subjectRouter from "./routes/subjectroutes.js";
import timetableRouter from "./routes/timetableroutes.js";
import attendanceRoutes from "./routes/attendanceroutes.js";
import marksRouter from "./routes/marksroutes.js";
import feeRouter from "./routes/feeroutes.js";
import contentRouter from "./routes/contentroutes.js";
import sgpaRouter from "./routes/sgparoutes.js";
import bookIssueRouter from "./routes/bookissueroutes.js";
import alumniRouter from "./routes/alumniroutes.js";
import notificationRouter from "./routes/notificationroutes.js";
import assignmentRouter from "./routes/assignmentroutes.js";
import leaveRequestRouter from "./routes/leaverequestroutes.js";
dotenv.config();

const app = express();


// Middlewares 
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(globalRateLimit);
app.use(helmet());
app.use(morgan("dev"));
app.use(compression());

// Database Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected Successfully"))
  .catch((error) => {
    console.error("❌ MongoDB Connection Error:", error);
    process.exit(1);
  });

// Health Check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "College ERP API is running 🚀",
  });
});

// Routes
app.use("/api/authusers", authUsersRoutes);
app.use("/api/student-profile", studentRoutes);
app.use("/api/teachers", teacherRoutes);
app.use("/api/mentors", mentorRoutes);
app.use("/api/accountants", accountantRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/password", passwordRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/sections", sectionRoutes);
app.use("/api/student-section", studentSectionRoutes);
app.use("/api/subjects", subjectRouter);
app.use("/api/timetable", timetableRouter);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/marks", marksRouter);
app.use("/api/fees", feeRouter);
app.use("/api/content", contentRouter);
app.use("/api/sgpa", sgpaRouter);
app.use("/api/books", bookIssueRouter);
app.use("/api/alumni", alumniRouter);
app.use("/api/notifications", notificationRouter);
app.use("/api/assignments", assignmentRouter);
app.use("/api/leave-requests", leaveRequestRouter);
// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found.",
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
 
