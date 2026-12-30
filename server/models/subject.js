// import mongoose from "mongoose";

// const subjectSchema = new mongoose.Schema(
//   {
//     name: {
//       type: String,
//       required: true,
//       trim: true,
//     },
//     code: {
//       type: String,
//       required: true,
//       trim: true,
//       uppercase: true,
//       unique: true,
//     },
//     course: {
//       type: String,
//       required: true,
//       trim: true,
//       uppercase: true,
//       enum: [
//         "BCA",
//         "BCA DIPLOMA 6 MONTH",
//         "BCA DIPLOMA 1 YEAR",
//         "B.COM (H)",
//         "BBA",
//         "B.SC (FD)",
//         "BHMCT",
//       ],
//     },
//     createdBy: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: true,
//       index: true,
//     },
//     isActive: {
//       type: Boolean,
//       default: true,
//       index: true,
//     },
//   },
//   { timestamps: true },
// );

// subjectSchema.index({ course: 1, isActive: 1 });

// export default mongoose.model("Subject", subjectSchema);

import mongoose from "mongoose";

const subjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      unique: true,
    },
    course: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      enum: [
        "BCA",
        "BCA DIPLOMA 6 MONTH",
        "BCA DIPLOMA 1 YEAR",
        "B.COM (H)",
        "BBA",
        "B.SC (FD)",
        "BHMCT",
      ],
    },

    // Theory: internal 40 (Avg Assignment + Sessional MST + Attendance) /
    // external 60. Practical: internal 30 (Performance + File + Viva +
    // Attendance) / external 70. A subject that's conceptually both is
    // created as TWO separate Subject records (one theory, one
    // practical) — never a third "hybrid" type. See marks.js.
    subjectType: {
      type: String,
      enum: ["theory", "practical"],
      default: "theory",
      required: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true },
);

subjectSchema.index({ course: 1, isActive: 1 });

export default mongoose.model("Subject", subjectSchema);