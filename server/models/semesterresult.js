import mongoose from "mongoose";

const semesterResultSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    section: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Section",
      required: true,
    },
    course: {
      type: String,
      required: true,
      uppercase: true,
    },
    semester: {
      type: Number,
      required: true,
    },
    sgpa: {
      type: Number,
      required: true,
      min: 0,
      max: 10,
    },
    enteredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

// One SGPA per student per semester
semesterResultSchema.index({ student: 1, semester: 1 }, { unique: true });

export default mongoose.model("SemesterResult", semesterResultSchema);
