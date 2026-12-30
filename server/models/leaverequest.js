import mongoose from "mongoose";

export const LEAVE_STATUS = ["pending", "approved", "rejected"];

const leaveRequestSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Denormalized at request time from the student's active StudentSection.
    // Keeps this doc queryable by section without a join, and keeps history
    // correct even if the student's section assignment changes later.
    section: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Section",
      required: true,
      index: true,
    },

    fromDate: {
      type: Date,
      required: true,
    },

    toDate: {
      type: Date,
      required: true,
    },

    reason: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 300,
    },

    status: {
      type: String,
      enum: LEAVE_STATUS,
      default: "pending",
      index: true,
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },

    reviewNote: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },
  },
  { timestamps: true },
);

leaveRequestSchema.pre("validate", function () {
  if (this.fromDate && this.toDate && this.fromDate > this.toDate) {
    throw new Error("fromDate cannot be after toDate.");
  }
});

// Core query the teacher/mentor dashboard component runs:
// "what leave covers this section on this date".
leaveRequestSchema.index({ section: 1, status: 1, fromDate: 1, toDate: 1 });

// Student's own history + overlap checks on create.
leaveRequestSchema.index({ student: 1, status: 1, fromDate: 1, toDate: 1 });

export default mongoose.model("LeaveRequest", leaveRequestSchema);
