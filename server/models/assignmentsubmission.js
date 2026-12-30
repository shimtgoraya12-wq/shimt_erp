import mongoose from "mongoose";

// A single student's PDF submission against one Assignment slot.
// There is intentionally NO "status: draft/pending" or update timestamp
// workflow here — once created, a submission is final. No PUT/DELETE
// route exists for this resource anywhere in the API (see routes file).
const assignmentSubmissionSchema = new mongoose.Schema(
  {
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assignment",
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      // NOTE: adjust ref to match your actual user/student model name
      // (e.g. "User" or "Student") used elsewhere in the codebase.
      ref: "User",
      required: true,
    },
    section: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Section",
      required: true,
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
    },
    // Snapshotted at submit time (same reasoning as Attendance/Assignment).
    course: { type: String, required: true },
    year: { type: Number, required: true },
    semester: { type: Number, required: true },
    assignmentNumber: {
      type: Number,
      required: true,
      enum: [1, 2],
    },
    // Relative path segment used to locate the file on disk. Never
    // returned directly in list responses — only resolved server-side by
    // the preview controller after an access check.
    fileUrl: { type: String, required: true }, // ImageKit filePath (e.g. /assignments/xxx.pdf)
    fileId: { type: String, required: true }, // ImageKit fileId — needed for signed preview URL
    fileName: { type: String, required: true },
    status: {
      type: String,
      enum: ["submitted"],
      default: "submitted",
    },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

// Hard DB-level guarantee: a student can submit an assignment number
// exactly once. This is what makes "no edit, no delete, no resubmit"
// bulletproof even if the controller-level check is ever bypassed.
assignmentSubmissionSchema.index(
  { assignment: 1, student: 1 },
  { unique: true },
);

// Fast lookups for the teacher/mentor "section submissions" view.
assignmentSubmissionSchema.index({ section: 1, subject: 1, semester: 1 });

export default mongoose.model(
  "AssignmentSubmission",
  assignmentSubmissionSchema,
);
