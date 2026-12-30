
// import mongoose from "mongoose";

// const marksSchema = new mongoose.Schema(
//   {
//     student: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: true,
//       index: true,
//     },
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

//     course: {
//       type: String,
//       required: true,
//       uppercase: true,
//     },
//     year: {
//       type: Number,
//       required: true,
//     },
//     semester: {
//       type: Number,
//       required: true,
//       index: true,
//     },

//     // ---- Theory-only: marking scheme ----
//     // Chosen by the mentor/teacher per section+subject. Both schemes add
//     // up to 100:
//     //   40 -> internal 40 + external 60 (sessional out of 24)
//     //   30 -> internal 30 + external 70 (sessional out of 18)
//     // Defaults to 40 so documents saved before this field existed keep
//     // behaving exactly as before. Not set for "practical" subjects
//     // (always internal 30 + external 70).
//     internalMax: { type: Number, enum: [30, 40], default: 40 },

//     // ---- Theory-only raw inputs ----
//     // "ab" (any case, absent) is accepted for these four on the frontend
//     // and normalized to 0 by the controller. Unused (stay null) when the
//     // subject is "practical".
//     assignment1: { type: Number, min: 0, max: 10, default: null },
//     assignment2: { type: Number, min: 0, max: 10, default: null },

//     // MST1/MST2 are on different raw scales in the source marksheet
//     // (MST1 up to ~30, MST2 up to ~60) — normalized down to the sessional
//     // scale (24 or 18, depending on internalMax) via sessionalMarks below,
//     // not by capping these raw inputs.
//     mst1: { type: Number, min: 0, max: 30, default: null },
//     mst2: { type: Number, min: 0, max: 60, default: null },

//     // ---- Theory-only computed ----
//     // avgAssignment = (assignment1 + assignment2) / 2 — kept as a
//     // decimal, NOT rounded (e.g. 7.5), unlike the other computed fields.
//     // Always on the raw 0-10 scale; the 30 scheme applies its 0.75 weight
//     // inside internalTotal, not here.
//     avgAssignment: { type: Number, min: 0, max: 10, default: null },

//     // avgMst2 = round(mst2 / 2) — the intermediate "2nd MST average"
//     // column from the source marksheet.
//     avgMst2: { type: Number, min: 0, max: 30, default: null },

//     // sessionalMarks = round((mst1 + avgMst2) * S / 60), capped at S,
//     // where S = 24 (internalMax 40) or 18 (internalMax 30) — the final
//     // "formulated marks of MST". Schema max is 24 (the wider ceiling).
//     sessionalMarks: { type: Number, min: 0, max: 24, default: null },

//     // ---- Practical-only raw inputs ----
//     // Performance/File/Viva, each out of 8 — from the practical
//     // evaluation sheet. Unused (stay null) when the subject is "theory".
//     performance: { type: Number, min: 0, max: 8, default: null },
//     file: { type: Number, min: 0, max: 8, default: null },
//     viva: { type: Number, min: 0, max: 8, default: null },

//     // ---- Shared across both types ----
//     // Manually entered, out of 6 — attendance marks. Used by theory
//     // (part of the 40, or weighted 0.75 in the 30 scheme) and practical
//     // (part of the 30) alike; the exact role it plays is determined by
//     // subjectType and internalMax, not by this field.
//     attendance: { type: Number, min: 0, max: 6, default: null },

//     // Max is 70 (the widest ceiling — theory is 60 or 70 depending on
//     // internalMax, practical is 70); the controller enforces the precise
//     // limit for the subject type and scheme.
//     external: { type: Number, min: 0, max: 70, default: null },

//     // internalTotal:
//     //   theory    = avgAssignment*w + sessionalMarks + attendance*w
//     //               (w = 1 for the 40 scheme, 0.75 for the 30 scheme;
//     //               max 40 or 30; may be a 2-decimal value)
//     //   practical = performance + file + viva + attendance (max 30)
//     // total = internalTotal + external (max 100 either way).
//     // Schema max is 40 (the widest ceiling); controller enforces the
//     // precise limit.
//     internalTotal: { type: Number, min: 0, max: 40, default: null },
//     total: { type: Number, min: 0, max: 100, default: null },

//     markedBy: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: true,
//     },
//   },
//   { timestamps: true },
// );

// marksSchema.index(
//   { student: 1, section: 1, subject: 1, semester: 1 },
//   { unique: true },
// );
// marksSchema.index({ section: 1, subject: 1 });
// marksSchema.index({ student: 1, semester: 1 });

// export default mongoose.model("Marks", marksSchema);

import mongoose from "mongoose";

const marksSchema = new mongoose.Schema(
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
      index: true,
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
      index: true,
    },

    course: {
      type: String,
      required: true,
      uppercase: true,
    },
    year: {
      type: Number,
      required: true,
    },
    semester: {
      type: Number,
      required: true,
      index: true,
    },

    // ---- Theory-only: marking scheme ----
    // Chosen by the mentor/teacher per section+subject. Both schemes add
    // up to 100:
    //   40 -> internal 40 + external 60 (sessional out of 24)
    //   30 -> internal 30 + external 70 (sessional out of 18)
    // Defaults to 40 so documents saved before this field existed keep
    // behaving exactly as before. Not set for "practical" subjects.
    internalMax: { type: Number, enum: [30, 40], default: 40 },

    // ---- Practical-only: weightage chosen by mentor/teacher ----
    // Decided BEFORE marks are uploaded. Internal and External are both
    // free (each 1-100) and performanceMax + fileMax + vivaMax +
    // attendanceMax = internalMax.
    // null on theory docs and on legacy practical docs (which fall back to
    // the old fixed 8/8/8/6 + 70 in the controller).
    practicalConfig: {
      type: new mongoose.Schema(
        {
          internalMax: { type: Number, min: 1, max: 100 },
          externalMax: { type: Number, min: 1, max: 100 },
          performanceMax: { type: Number, min: 1, max: 99 },
          fileMax: { type: Number, min: 1, max: 99 },
          vivaMax: { type: Number, min: 1, max: 99 },
          attendanceMax: { type: Number, min: 1, max: 99 },
        },
        { _id: false },
      ),
      default: null,
    },

    // ---- Theory-only raw inputs ----
    // "ab" (any case, absent) is accepted for these four on the frontend
    // and normalized to 0 by the controller. Unused (stay null) when the
    // subject is "practical".
    assignment1: { type: Number, min: 0, max: 10, default: null },
    assignment2: { type: Number, min: 0, max: 10, default: null },

    // MST1/MST2 are on different raw scales in the source marksheet
    // (MST1 up to ~30, MST2 up to ~60) — normalized down to the sessional
    // scale (24 or 18, depending on internalMax) via sessionalMarks below,
    // not by capping these raw inputs.
    mst1: { type: Number, min: 0, max: 30, default: null },
    mst2: { type: Number, min: 0, max: 60, default: null },

    // ---- Theory-only computed ----
    // avgAssignment = (assignment1 + assignment2) / 2 — kept as a
    // decimal, NOT rounded (e.g. 7.5), unlike the other computed fields.
    avgAssignment: { type: Number, min: 0, max: 10, default: null },

    // avgMst2 = round(mst2 / 2) — the intermediate "2nd MST average"
    // column from the source marksheet.
    avgMst2: { type: Number, min: 0, max: 30, default: null },

    // sessionalMarks = round((mst1 + avgMst2) * S / divisor), capped at S,
    // where S = 24 (internalMax 40) or 18 (internalMax 30).
    sessionalMarks: { type: Number, min: 0, max: 24, default: null },

    // ---- Practical-only raw inputs ----
    // Limits are set per section+subject via practicalConfig. The schema
    // ceiling is 100 (the widest possible); the controller enforces the
    // precise maximum. Unused (stay null) when the subject is "theory".
    performance: { type: Number, min: 0, max: 100, default: null },
    file: { type: Number, min: 0, max: 100, default: null },
    viva: { type: Number, min: 0, max: 100, default: null },

    // ---- Shared across both types ----
    // Manually entered attendance marks. Theory: out of 6. Practical: out
    // of practicalConfig.attendanceMax. Controller enforces the real limit.
    attendance: { type: Number, min: 0, max: 100, default: null },

    // Theory: 60 or 70 depending on internalMax. Practical:
    // practicalConfig.externalMax. Controller enforces the real limit.
    external: { type: Number, min: 0, max: 100, default: null },

    // internalTotal:
    //   theory    = avgAssignment + sessionalMarks + attendance
    //               (max 40 or 30; may be a 2-decimal value)
    //   practical = performance + file + viva + attendance
    //               (max practicalConfig.internalMax)
    // total = internalTotal + external. Theory is always out of 100;
    // practical is out of practicalConfig.internalMax + externalMax.
    internalTotal: { type: Number, min: 0, max: 100, default: null },
    total: { type: Number, min: 0, max: 200, default: null },

    markedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

marksSchema.index(
  { student: 1, section: 1, subject: 1, semester: 1 },
  { unique: true },
);
marksSchema.index({ section: 1, subject: 1 });
marksSchema.index({ student: 1, semester: 1 });

export default mongoose.model("Marks", marksSchema);