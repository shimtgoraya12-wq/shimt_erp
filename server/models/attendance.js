// import mongoose from "mongoose";

// const attendanceRecordSchema = new mongoose.Schema(
//   {
//     student: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: true,
//     },
//     status: {
//       type: String,
//       enum: ["present", "absent", "leave"],
//       required: true,
//     },
//   },
//   { _id: false },
// );
// const attendanceSchema = new mongoose.Schema(
//   {
//     section: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Section",
//       required: true,
//       index: true,
//     },
//     subject: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Subject",
//       required: true,
//       index: true,
//     },
//     date: { type: Date, required: true, index: true },
//     markedBy: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: true,
//     },

//     // Snapshotted at mark-time — stays correct even if the Section's
//     // year/semester is later promoted to the next term.
//     course: { type: String, required: true, uppercase: true },
//     year: { type: Number, required: true },
//     semester: { type: Number, required: true, index: true },

//     records: {
//       type: [attendanceRecordSchema],
//       required: true,
//       validate: {
//         validator: (arr) => Array.isArray(arr) && arr.length > 0,
//         message: "At least one attendance record is required.",
//       },
//     },
//   },
//   { timestamps: true },
// );

// // One attendance sheet per section + subject + day
// attendanceSchema.index({ section: 1, subject: 1, date: 1 }, { unique: true });

// export default mongoose.model("Attendance", attendanceSchema);

import mongoose from "mongoose";

const attendanceRecordSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["present", "absent", "leave"],
      required: true,
    },
  },
  { _id: false },
);

const attendanceSchema = new mongoose.Schema(
  {
    section: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Section",
      required: true,
      index: true,
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
      index: true,
    },
    date: { type: Date, required: true, index: true },

    // Which timetable lecture this sheet belongs to — this is what lets
    // the same subject be marked separately for each lecture it has on
    // the same day (e.g. two periods of the same subject).
    day: {
      type: String,
      enum: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      required: true,
    },
    period: {
      type: Number,
      required: true,
      min: 1,
      max: 8,
    },

    markedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Snapshotted at mark-time — stays correct even if the Section's
    // year/semester is later promoted to the next term.
    course: { type: String, required: true, uppercase: true },
    year: { type: Number, required: true },
    semester: { type: Number, required: true, index: true },

    records: {
      type: [attendanceRecordSchema],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "At least one attendance record is required.",
      },
    },
  },
  { timestamps: true },
);

// One attendance sheet per section + subject + day + PERIOD — this is the
// key change that allows the same subject to be marked separately for
// each lecture period on the same day, instead of overwriting.
attendanceSchema.index(
  { section: 1, subject: 1, date: 1, period: 1 },
  { unique: true },
);

export default mongoose.model("Attendance", attendanceSchema);