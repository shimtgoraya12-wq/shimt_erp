import mongoose from "mongoose";

// Represents ONE assignment slot: assignmentNumber (1 or 2) for a given
// section + subject + semester. This is auto-provisioned (upsert) the
// first time any student submits against this combination — there is no
// separate "create assignment" flow, matching the fixed 2-assignments
// per-subject-per-semester requirement.
const assignmentSchema = new mongoose.Schema(
  {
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
    // Snapshot fields taken from the section at creation time — kept in
    // sync with the same "snapshot at mark/submit time" pattern used for
    // Attendance, so a later section promotion never mutates old data.
    course: { type: String, required: true },
    year: { type: Number, required: true },
    semester: { type: Number, required: true },
    assignmentNumber: {
      type: Number,
      required: true,
      enum: [1, 2],
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

// One assignment slot per section+subject+semester+number.
assignmentSchema.index(
  { section: 1, subject: 1, semester: 1, assignmentNumber: 1 },
  { unique: true },
);

export default mongoose.model("Assignment", assignmentSchema);
