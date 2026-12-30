// import Marks from "../models/marks.js";
// import Section from "../models/sections.js";
// import Subject from "../models/subject.js";
// import StudentSection from "../models/studentsection.js";
// import TimetableSlot from "../models/timetableslot.js";

// // Same permission model as Attendance: mentor owns section + created the
// // subject; teacher must have a TimetableSlot proving they teach this exact
// // section+subject combo.
// const ensureCanAccessMarks = async (sectionId, subjectId, user) => {
//   const section = await Section.findOne({
//     _id: sectionId,
//     isActive: true,
//   }).lean();

//   if (!section) {
//     return { error: "Section not found.", status: 404 };
//   }

//   const subject = await Subject.findOne({
//     _id: subjectId,
//     isActive: true,
//   }).lean();

//   if (!subject) {
//     return { error: "Subject not found.", status: 404 };
//   }

//   if (subject.course !== section.course) {
//     return {
//       error: "Subject does not belong to this section's course.",
//       status: 400,
//     };
//   }

//   if (user.role === "mentor") {
//     if (section.mentor.toString() !== user._id.toString()) {
//       return { error: "You can only manage your own section.", status: 403 };
//     }

//     if (subject.createdBy.toString() !== user._id.toString()) {
//       return { error: "You can only use subjects you created.", status: 403 };
//     }

//     return { section, subject };
//   }

//   if (user.role === "teacher") {
//     const slotExists = await TimetableSlot.findOne({
//       teacher: user._id,
//       section: sectionId,
//       subject: subjectId,
//     }).lean();

//     if (!slotExists) {
//       return {
//         error: "You are not assigned to teach this subject for this section.",
//         status: 403,
//       };
//     }

//     return { section, subject };
//   }

//   return { error: "Unauthorized.", status: 403 };
// };

// // Fixed splits per subject type — confirmed with the client. A subject
// // that's conceptually both is created as two separate Subject records,
// // never a third "hybrid" type.
// const EXTERNAL_MAX_BY_TYPE = { theory: 60, practical: 70 };

// const MST1_MAX = 30;
// const MST2_MAX = 60;
// const ASSIGNMENT_MAX = 10;
// const ATTENDANCE_MAX = 6;
// const PRACTICAL_COMPONENT_MAX = 8; // performance / file / viva

// // Which raw keys a record may carry, per subject type — sending a
// // theory-only key for a practical subject (or vice versa) is rejected.
// const THEORY_KEYS = [
//   "mst1",
//   "mst2",
//   "assignment1",
//   "assignment2",
//   "attendance",
// ];
// const PRACTICAL_KEYS = ["performance", "file", "viva", "attendance"];
// const SHARED_KEYS = ["external"];

// const ALL_RAW_KEYS = [
//   "mst1",
//   "mst2",
//   "assignment1",
//   "assignment2",
//   "attendance",
//   "performance",
//   "file",
//   "viva",
//   "external",
// ];

// const componentLimitsFor = (subjectType) => {
//   if (subjectType === "practical") {
//     return {
//       performance: PRACTICAL_COMPONENT_MAX,
//       file: PRACTICAL_COMPONENT_MAX,
//       viva: PRACTICAL_COMPONENT_MAX,
//       attendance: ATTENDANCE_MAX,
//       external: EXTERNAL_MAX_BY_TYPE.practical,
//     };
//   }
//   return {
//     mst1: MST1_MAX,
//     mst2: MST2_MAX,
//     assignment1: ASSIGNMENT_MAX,
//     assignment2: ASSIGNMENT_MAX,
//     attendance: ATTENDANCE_MAX,
//     external: EXTERNAL_MAX_BY_TYPE.theory,
//   };
// };

// const allowedKeysFor = (subjectType) =>
//   subjectType === "practical"
//     ? [...PRACTICAL_KEYS, ...SHARED_KEYS]
//     : [...THEORY_KEYS, ...SHARED_KEYS];

// // "ab" is only meaningful for theory's MST/Assignment fields — matches
// // the source marksheet's convention (absent in a test/assignment = 0).
// const AB_ALLOWED_KEYS = ["mst1", "mst2", "assignment1", "assignment2"];

// // null/undefined/"" means "not entered yet" — distinct from an actual 0.
// const isEmptyValue = (v) => v === null || v === undefined || v === "";

// const isAbsentValue = (v) =>
//   typeof v === "string" && v.trim().toLowerCase() === "ab";

// // Converts "ab" (any case) to 0 for the allowed keys, leaves genuine
// // empty values as null, and passes numbers through untouched.
// const normalizeValue = (key, v) => {
//   if (isEmptyValue(v)) return null;
//   if (AB_ALLOWED_KEYS.includes(key) && isAbsentValue(v)) return 0;
//   return v;
// };

// const roundHalfUp = (n) => Math.floor(n + 0.5);

// // A record is only expected to carry the field(s) for the stage currently
// // being saved. Any key outside this subject type's allowed set is
// // rejected outright, so a practical subject can never end up with a
// // stray mst1 value, and vice versa.
// const validateRecord = (r, subjectType) => {
//   if (!r?.student) return false;

//   const allowedKeys = allowedKeysFor(subjectType);
//   const limits = componentLimitsFor(subjectType);

//   const hasDisallowedKey = Object.keys(r).some(
//     (key) => key !== "student" && !allowedKeys.includes(key),
//   );
//   if (hasDisallowedKey) return false;

//   return Object.entries(limits).every(([key, max]) => {
//     if (!Object.prototype.hasOwnProperty.call(r, key)) return true;
//     const v = normalizeValue(key, r[key]);
//     if (v === null) return true;
//     return typeof v === "number" && !Number.isNaN(v) && v >= 0 && v <= max;
//   });
// };

// // avgAssignment = (a1 + a2) / 2 — kept as a plain decimal, NOT rounded.
// const computeAvgAssignment = (a1, a2) => {
//   if (isEmptyValue(a1) || isEmptyValue(a2)) return null;
//   return (a1 + a2) / 2;
// };

// // avgMst2 = round(mst2 / 2) — the intermediate "2nd MST average".
// const computeAvgMst2 = (mst2) => {
//   if (isEmptyValue(mst2)) return null;
//   return roundHalfUp(mst2 / 2);
// };

// // sessionalMarks = round((mst1 + avgMst2) * 24 / 60), capped at 24.
// const computeSessionalMarks = (mst1, avgMst2) => {
//   if (isEmptyValue(mst1) || isEmptyValue(avgMst2)) return null;
//   const raw = roundHalfUp(((mst1 + avgMst2) * 24) / 60);
//   return Math.min(raw, 24);
// };

// export const upsertMarks = async (req, res) => {
//   try {
//     const { section, subject, records } = req.body;

//     if (
//       !section ||
//       !subject ||
//       !Array.isArray(records) ||
//       records.length === 0
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Section, subject and records are required.",
//       });
//     }

//     const {
//       error,
//       status,
//       section: sectionDoc,
//       subject: subjectDoc,
//     } = await ensureCanAccessMarks(section, subject, req.user);

//     if (error) {
//       return res.status(status).json({ success: false, message: error });
//     }

//     const subjectType =
//       subjectDoc.subjectType === "practical" ? "practical" : "theory";

//     if (!records.every((r) => validateRecord(r, subjectType))) {
//       return res.status(400).json({
//         success: false,
//         message:
//           subjectType === "practical"
//             ? "Each record needs a valid student. Only 'performance', 'file', 'viva' (0-8 each), 'attendance' (0-6) and 'external' (0-70) are accepted for a practical subject."
//             : "Each record needs a valid student, with entered marks in range (MST1: 0-30, MST2: 0-60, Assignments: 0-10 each, Attendance: 0-6, External: 0-60). 'ab' is accepted for MST/Assignment fields and is treated as 0.",
//       });
//     }

//     const uniqueStudentIds = [...new Set(records.map((r) => r.student))];

//     const validAssignments = await StudentSection.find({
//       section,
//       student: { $in: uniqueStudentIds },
//       isActive: true,
//     })
//       .select("student")
//       .lean();

//     if (validAssignments.length !== uniqueStudentIds.length) {
//       return res.status(400).json({
//         success: false,
//         message: "One or more students are not assigned to this section.",
//       });
//     }

//     // Staged saving: a request for e.g. just MST1 only carries
//     // { student, mst1 }. To avoid wiping out marks already saved for
//     // other stages, we load the existing documents first and merge —
//     // only the field(s) actually present in this request are updated.
//     const existingDocs = await Marks.find({
//       section,
//       subject,
//       semester: sectionDoc.semester,
//       student: { $in: uniqueStudentIds },
//     }).lean();
//     const existingByStudent = new Map(
//       existingDocs.map((d) => [d.student.toString(), d]),
//     );

//     const operations = records.map((r) => {
//       const existing = existingByStudent.get(r.student) ?? {};

//       const merged = {};
//       ALL_RAW_KEYS.forEach((key) => {
//         if (Object.prototype.hasOwnProperty.call(r, key)) {
//           merged[key] = normalizeValue(key, r[key]);
//         } else {
//           merged[key] = existing[key] ?? null;
//         }
//       });

//       let internalTotal = null;
//       let avgAssignment = null;
//       let avgMst2 = null;
//       let sessionalMarks = null;

//       if (subjectType === "theory") {
//         avgAssignment = computeAvgAssignment(
//           merged.assignment1,
//           merged.assignment2,
//         );
//         avgMst2 = computeAvgMst2(merged.mst2);
//         sessionalMarks = computeSessionalMarks(merged.mst1, avgMst2);

//         internalTotal =
//           !isEmptyValue(avgAssignment) &&
//           !isEmptyValue(sessionalMarks) &&
//           !isEmptyValue(merged.attendance)
//             ? avgAssignment + sessionalMarks + merged.attendance
//             : null;
//       } else {
//         internalTotal =
//           !isEmptyValue(merged.performance) &&
//           !isEmptyValue(merged.file) &&
//           !isEmptyValue(merged.viva) &&
//           !isEmptyValue(merged.attendance)
//             ? merged.performance + merged.file + merged.viva + merged.attendance
//             : null;
//       }

//       const total =
//         internalTotal !== null && !isEmptyValue(merged.external)
//           ? internalTotal + merged.external
//           : null;

//       return {
//         updateOne: {
//           // Filter includes semester — keeps a promoted section's
//           // new-semester save from overwriting the OLD semester's
//           // document for the same subject.
//           filter: {
//             student: r.student,
//             section,
//             subject,
//             semester: sectionDoc.semester,
//           },
//           update: {
//             $set: {
//               student: r.student,
//               section,
//               subject,
//               course: sectionDoc.course,
//               year: sectionDoc.year,
//               semester: sectionDoc.semester,
//               ...merged,
//               avgAssignment,
//               avgMst2,
//               sessionalMarks,
//               internalTotal,
//               total,
//               markedBy: req.user._id,
//             },
//           },
//           upsert: true,
//         },
//       };
//     });

//     await Marks.bulkWrite(operations);

//     return res.status(200).json({
//       success: true,
//       message: `Marks saved for ${records.length} student(s).`,
//     });
//   } catch (error) {
//     console.error(error);

//     if (error.code === 11000) {
//       return res.status(409).json({
//         success: false,
//         message: "Duplicate marks entry detected.",
//       });
//     }

//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };

// export const getSectionSubjectMarks = async (req, res) => {
//   try {
//     const { section, subject } = req.query;

//     if (!section || !subject) {
//       return res.status(400).json({
//         success: false,
//         message: "Section and subject are required.",
//       });
//     }

//     const {
//       error,
//       status,
//       section: sectionDoc,
//     } = await ensureCanAccessMarks(section, subject, req.user);

//     if (error) {
//       return res.status(status).json({ success: false, message: error });
//     }

//     const marks = await Marks.find({
//       section,
//       subject,
//       semester: sectionDoc.semester,
//     }).lean();

//     return res.status(200).json({
//       success: true,
//       data: marks,
//     });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };

// const mapMarksSubjectEntry = (m) => ({
//   subject: m.subject,
//   assignment1: m.assignment1,
//   assignment2: m.assignment2,
//   avgAssignment: m.avgAssignment,
//   mst1: m.mst1,
//   mst2: m.mst2,
//   avgMst2: m.avgMst2,
//   sessionalMarks: m.sessionalMarks,
//   performance: m.performance,
//   file: m.file,
//   viva: m.viva,
//   attendance: m.attendance,
//   internalTotal: m.internalTotal,
//   external: m.external,
//   total: m.total,
// });

// export const getStudentMarksRecord = async (req, res) => {
//   try {
//     const { studentId } = req.params;

//     const marks = await Marks.find({ student: studentId })
//       .populate("subject", "name code subjectType")
//       .sort({ semester: 1, "subject.name": 1 })
//       .lean();

//     // Group by semester so a student dashboard can render one card per semester
//     const grouped = {};

//     marks.forEach((m) => {
//       const key = `${m.course}-${m.semester}`;

//       if (!grouped[key]) {
//         grouped[key] = {
//           course: m.course,
//           year: m.year,
//           semester: m.semester,
//           subjects: [],
//         };
//       }

//       grouped[key].subjects.push(mapMarksSubjectEntry(m));
//     });

//     const semesterWise = Object.values(grouped).sort(
//       (a, b) => a.semester - b.semester,
//     );

//     return res.status(200).json({
//       success: true,
//       data: semesterWise,
//     });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };

// // Student viewing their OWN marks — identity comes from the token, never
// // from a URL param, so no student can ever query another student's record.
// export const getMyMarksRecord = async (req, res) => {
//   try {
//     const marks = await Marks.find({ student: req.user._id })
//       .populate("subject", "name code subjectType")
//       .sort({ semester: 1, "subject.name": 1 })
//       .lean();

//     const grouped = {};

//     marks.forEach((m) => {
//       const key = `${m.course}-${m.semester}`;

//       if (!grouped[key]) {
//         grouped[key] = {
//           course: m.course,
//           year: m.year,
//           semester: m.semester,
//           subjects: [],
//         };
//       }

//       grouped[key].subjects.push(mapMarksSubjectEntry(m));
//     });

//     const semesterWise = Object.values(grouped).sort(
//       (a, b) => a.semester - b.semester,
//     );

//     return res.status(200).json({
//       success: true,
//       data: semesterWise,
//     });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };

// import Marks from "../models/marks.js";
// import Section from "../models/sections.js";
// import Subject from "../models/subject.js";
// import StudentSection from "../models/studentsection.js";
// import TimetableSlot from "../models/timetableslot.js";

// // Same permission model as Attendance: mentor owns section + created the
// // subject; teacher must have a TimetableSlot proving they teach this exact
// // section+subject combo.
// const ensureCanAccessMarks = async (sectionId, subjectId, user) => {
//   const section = await Section.findOne({
//     _id: sectionId,
//     isActive: true,
//   }).lean();

//   if (!section) {
//     return { error: "Section not found.", status: 404 };
//   }

//   const subject = await Subject.findOne({
//     _id: subjectId,
//     isActive: true,
//   }).lean();

//   if (!subject) {
//     return { error: "Subject not found.", status: 404 };
//   }

//   if (subject.course !== section.course) {
//     return {
//       error: "Subject does not belong to this section's course.",
//       status: 400,
//     };
//   }

//   if (user.role === "mentor") {
//     if (section.mentor.toString() !== user._id.toString()) {
//       return { error: "You can only manage your own section.", status: 403 };
//     }

//     if (subject.createdBy.toString() !== user._id.toString()) {
//       return { error: "You can only use subjects you created.", status: 403 };
//     }

//     return { section, subject };
//   }

//   if (user.role === "teacher") {
//     const slotExists = await TimetableSlot.findOne({
//       teacher: user._id,
//       section: sectionId,
//       subject: subjectId,
//     }).lean();

//     if (!slotExists) {
//       return {
//         error: "You are not assigned to teach this subject for this section.",
//         status: 403,
//       };
//     }

//     return { section, subject };
//   }

//   return { error: "Unauthorized.", status: 403 };
// };

// /* ---------------------------------------------------------
//    Scheme configuration
// --------------------------------------------------------- */
// // THEORY subjects can be marked on one of two schemes, chosen by the
// // mentor/teacher when saving marks. Both add up to 100.
// //
// //   40 scheme: internal 40 (assignment 10 + sessional 24 + attendance 6)
// //              + external 60
// //   30 scheme: internal 30 (assignment 7.5 + sessional 18 + attendance 4.5)
// //              + external 70
// //
// // Raw entry limits (assignments 0-10, attendance 0-6, MSTs) are the same
// // in both schemes; the scheme only changes how they are weighted.
// // >>> If your marksheet uses different weights for 30, edit them here. <<<
// const THEORY_CONFIG = {
//   40: {
//     sessionalMax: 24,
//     assignmentScale: 1,
//     attendanceScale: 1,
//     externalMax: 60,
//   },
//   30: {
//     sessionalMax: 18,
//     assignmentScale: 0.75,
//     attendanceScale: 0.75,
//     externalMax: 70,
//   },
// };
// const VALID_INTERNAL_MAX = [30, 40];
// const DEFAULT_THEORY_INTERNAL_MAX = 40;

// // Practical is fixed (internal 30 + external 70) — unchanged.
// const PRACTICAL_EXTERNAL_MAX = 70;

// const MST1_MAX = 30;
// const MST2_MAX = 60;
// const ASSIGNMENT_MAX = 10;
// const ATTENDANCE_MAX = 6;
// const PRACTICAL_COMPONENT_MAX = 8; // performance / file / viva

// // Which raw keys a record may carry, per subject type — sending a
// // theory-only key for a practical subject (or vice versa) is rejected.
// const THEORY_KEYS = [
//   "mst1",
//   "mst2",
//   "assignment1",
//   "assignment2",
//   "attendance",
// ];
// const PRACTICAL_KEYS = ["performance", "file", "viva", "attendance"];
// const SHARED_KEYS = ["external"];

// const ALL_RAW_KEYS = [
//   "mst1",
//   "mst2",
//   "assignment1",
//   "assignment2",
//   "attendance",
//   "performance",
//   "file",
//   "viva",
//   "external",
// ];

// const normalizeInternalMax = (v) => {
//   const n = Number(v);
//   return VALID_INTERNAL_MAX.includes(n) ? n : DEFAULT_THEORY_INTERNAL_MAX;
// };

// const externalMaxFor = (subjectType, internalMax) =>
//   subjectType === "practical"
//     ? PRACTICAL_EXTERNAL_MAX
//     : THEORY_CONFIG[internalMax].externalMax;

// const componentLimitsFor = (subjectType, externalMax) => {
//   if (subjectType === "practical") {
//     return {
//       performance: PRACTICAL_COMPONENT_MAX,
//       file: PRACTICAL_COMPONENT_MAX,
//       viva: PRACTICAL_COMPONENT_MAX,
//       attendance: ATTENDANCE_MAX,
//       external: externalMax,
//     };
//   }
//   return {
//     mst1: MST1_MAX,
//     mst2: MST2_MAX,
//     assignment1: ASSIGNMENT_MAX,
//     assignment2: ASSIGNMENT_MAX,
//     attendance: ATTENDANCE_MAX,
//     external: externalMax,
//   };
// };

// const allowedKeysFor = (subjectType) =>
//   subjectType === "practical"
//     ? [...PRACTICAL_KEYS, ...SHARED_KEYS]
//     : [...THEORY_KEYS, ...SHARED_KEYS];

// // "ab" is only meaningful for theory's MST/Assignment fields — matches
// // the source marksheet's convention (absent in a test/assignment = 0).
// const AB_ALLOWED_KEYS = ["mst1", "mst2", "assignment1", "assignment2"];

// // null/undefined/"" means "not entered yet" — distinct from an actual 0.
// const isEmptyValue = (v) => v === null || v === undefined || v === "";

// const isAbsentValue = (v) =>
//   typeof v === "string" && v.trim().toLowerCase() === "ab";

// // Converts "ab" (any case) to 0 for the allowed keys, leaves genuine
// // empty values as null, and passes numbers through untouched.
// const normalizeValue = (key, v) => {
//   if (isEmptyValue(v)) return null;
//   if (AB_ALLOWED_KEYS.includes(key) && isAbsentValue(v)) return 0;
//   return v;
// };

// const roundHalfUp = (n) => Math.floor(n + 0.5);
// const round2 = (n) => Math.round(n * 100) / 100;

// // A record is only expected to carry the field(s) for the stage currently
// // being saved. Any key outside this subject type's allowed set is
// // rejected outright, so a practical subject can never end up with a
// // stray mst1 value, and vice versa.
// const validateRecord = (r, subjectType, externalMax) => {
//   if (!r?.student) return false;

//   const allowedKeys = allowedKeysFor(subjectType);
//   const limits = componentLimitsFor(subjectType, externalMax);

//   const hasDisallowedKey = Object.keys(r).some(
//     (key) => key !== "student" && !allowedKeys.includes(key),
//   );
//   if (hasDisallowedKey) return false;

//   return Object.entries(limits).every(([key, max]) => {
//     if (!Object.prototype.hasOwnProperty.call(r, key)) return true;
//     const v = normalizeValue(key, r[key]);
//     if (v === null) return true;
//     return typeof v === "number" && !Number.isNaN(v) && v >= 0 && v <= max;
//   });
// };

// // avgAssignment = (a1 + a2) / 2 — kept as a plain decimal, NOT rounded.
// const computeAvgAssignment = (a1, a2) => {
//   if (isEmptyValue(a1) || isEmptyValue(a2)) return null;
//   return (a1 + a2) / 2;
// };

// // avgMst2 = round(mst2 / 2) — the intermediate "2nd MST average".
// const computeAvgMst2 = (mst2) => {
//   if (isEmptyValue(mst2)) return null;
//   return roundHalfUp(mst2 / 2);
// };

// // sessionalMarks = round((mst1 + avgMst2) * sessionalMax / 60), capped at
// // sessionalMax (24 for the 40 scheme, 18 for the 30 scheme).
// const computeSessionalMarks = (mst1, avgMst2, sessionalMax) => {
//   if (isEmptyValue(mst1) || isEmptyValue(avgMst2)) return null;
//   const raw = roundHalfUp(((mst1 + avgMst2) * sessionalMax) / 60);
//   return Math.min(raw, sessionalMax);
// };

// // Derives every calculated field from the merged raw values. Used both
// // for normal saves and for recalculating existing documents when the
// // scheme (30/40) changes.
// const computeStoredFields = (merged, subjectType, internalMax) => {
//   let internalTotal = null;
//   let avgAssignment = null;
//   let avgMst2 = null;
//   let sessionalMarks = null;

//   if (subjectType === "theory") {
//     const cfg = THEORY_CONFIG[internalMax];

//     avgAssignment = computeAvgAssignment(
//       merged.assignment1,
//       merged.assignment2,
//     );
//     avgMst2 = computeAvgMst2(merged.mst2);
//     sessionalMarks = computeSessionalMarks(
//       merged.mst1,
//       avgMst2,
//       cfg.sessionalMax,
//     );

//     internalTotal =
//       !isEmptyValue(avgAssignment) &&
//       !isEmptyValue(sessionalMarks) &&
//       !isEmptyValue(merged.attendance)
//         ? round2(
//             avgAssignment * cfg.assignmentScale +
//               sessionalMarks +
//               merged.attendance * cfg.attendanceScale,
//           )
//         : null;
//   } else {
//     internalTotal =
//       !isEmptyValue(merged.performance) &&
//       !isEmptyValue(merged.file) &&
//       !isEmptyValue(merged.viva) &&
//       !isEmptyValue(merged.attendance)
//         ? merged.performance + merged.file + merged.viva + merged.attendance
//         : null;
//   }

//   const total =
//     internalTotal !== null && !isEmptyValue(merged.external)
//       ? round2(internalTotal + merged.external)
//       : null;

//   return { avgAssignment, avgMst2, sessionalMarks, internalTotal, total };
// };

// export const upsertMarks = async (req, res) => {
//   try {
//     const { section, subject, records, internalMax: rawInternalMax } = req.body;

//     if (!section || !subject || !Array.isArray(records)) {
//       return res.status(400).json({
//         success: false,
//         message: "Section, subject and records are required.",
//       });
//     }

//     const {
//       error,
//       status,
//       section: sectionDoc,
//       subject: subjectDoc,
//     } = await ensureCanAccessMarks(section, subject, req.user);

//     if (error) {
//       return res.status(status).json({ success: false, message: error });
//     }

//     const subjectType =
//       subjectDoc.subjectType === "practical" ? "practical" : "theory";

//     // Scheme choice (30/40) only applies to theory; ignored for practical.
//     let requestedInternalMax = null;
//     if (subjectType === "theory" && !isEmptyValue(rawInternalMax)) {
//       const n = Number(rawInternalMax);
//       if (!VALID_INTERNAL_MAX.includes(n)) {
//         return res.status(400).json({
//           success: false,
//           message:
//             "Internal marks must be either 30 or 40 for a theory subject.",
//         });
//       }
//       requestedInternalMax = n;
//     }

//     // Empty records are only fine when the request just switches the scheme.
//     if (records.length === 0 && requestedInternalMax === null) {
//       return res.status(400).json({
//         success: false,
//         message: "Section, subject and records are required.",
//       });
//     }

//     // Every existing marks doc for this section+subject+semester — needed
//     // both for staged merging and for recalculating on a scheme change.
//     const existingDocs = await Marks.find({
//       section,
//       subject,
//       semester: sectionDoc.semester,
//     }).lean();

//     const effectiveInternalMax =
//       subjectType === "theory"
//         ? (requestedInternalMax ??
//           (existingDocs.length > 0
//             ? normalizeInternalMax(existingDocs[0].internalMax)
//             : DEFAULT_THEORY_INTERNAL_MAX))
//         : null;

//     const externalMax = externalMaxFor(subjectType, effectiveInternalMax);

//     if (!records.every((r) => validateRecord(r, subjectType, externalMax))) {
//       return res.status(400).json({
//         success: false,
//         message:
//           subjectType === "practical"
//             ? "Each record needs a valid student. Only 'performance', 'file', 'viva' (0-8 each), 'attendance' (0-6) and 'external' (0-70) are accepted for a practical subject."
//             : `Each record needs a valid student, with entered marks in range (MST1: 0-30, MST2: 0-60, Assignments: 0-10 each, Attendance: 0-6, External: 0-${externalMax}). 'ab' is accepted for MST/Assignment fields and is treated as 0.`,
//       });
//     }

//     const uniqueStudentIds = [...new Set(records.map((r) => r.student))];

//     if (uniqueStudentIds.length > 0) {
//       const validAssignments = await StudentSection.find({
//         section,
//         student: { $in: uniqueStudentIds },
//         isActive: true,
//       })
//         .select("student")
//         .lean();

//       if (validAssignments.length !== uniqueStudentIds.length) {
//         return res.status(400).json({
//           success: false,
//           message: "One or more students are not assigned to this section.",
//         });
//       }
//     }

//     const existingByStudent = new Map(
//       existingDocs.map((d) => [d.student.toString(), d]),
//     );
//     const recordStudentSet = new Set(uniqueStudentIds.map(String));

//     const schemeChanged =
//       subjectType === "theory" &&
//       existingDocs.some(
//         (d) => normalizeInternalMax(d.internalMax) !== effectiveInternalMax,
//       );

//     const externalOverflow = [];

//     // Staged saving: a request for e.g. just MST1 only carries
//     // { student, mst1 }. To avoid wiping out marks already saved for
//     // other stages, we merge with the existing document — only the
//     // field(s) actually present in this request are updated.
//     const recordOps = records.map((r) => {
//       const existing = existingByStudent.get(String(r.student)) ?? {};

//       const merged = {};
//       ALL_RAW_KEYS.forEach((key) => {
//         if (Object.prototype.hasOwnProperty.call(r, key)) {
//           merged[key] = normalizeValue(key, r[key]);
//         } else {
//           merged[key] = existing[key] ?? null;
//         }
//       });

//       if (!isEmptyValue(merged.external) && merged.external > externalMax) {
//         externalOverflow.push(r.student);
//       }

//       const derived = computeStoredFields(
//         merged,
//         subjectType,
//         effectiveInternalMax,
//       );

//       return {
//         updateOne: {
//           // Filter includes semester — keeps a promoted section's
//           // new-semester save from overwriting the OLD semester's
//           // document for the same subject.
//           filter: {
//             student: r.student,
//             section,
//             subject,
//             semester: sectionDoc.semester,
//           },
//           update: {
//             $set: {
//               student: r.student,
//               section,
//               subject,
//               course: sectionDoc.course,
//               year: sectionDoc.year,
//               semester: sectionDoc.semester,
//               ...merged,
//               ...derived,
//               ...(subjectType === "theory"
//                 ? { internalMax: effectiveInternalMax }
//                 : {}),
//               markedBy: req.user._id,
//             },
//           },
//           upsert: true,
//         },
//       };
//     });

//     // Scheme switched (e.g. 40 -> 30): students NOT in this request still
//     // have totals calculated under the old scheme, so recalculate them too.
//     const recalcOps = schemeChanged
//       ? existingDocs
//           .filter((d) => !recordStudentSet.has(d.student.toString()))
//           .map((d) => {
//             const merged = {};
//             ALL_RAW_KEYS.forEach((key) => {
//               merged[key] = d[key] ?? null;
//             });

//             if (
//               !isEmptyValue(merged.external) &&
//               merged.external > externalMax
//             ) {
//               externalOverflow.push(d.student);
//             }

//             return {
//               updateOne: {
//                 filter: { _id: d._id },
//                 update: {
//                   $set: {
//                     ...computeStoredFields(
//                       merged,
//                       subjectType,
//                       effectiveInternalMax,
//                     ),
//                     internalMax: effectiveInternalMax,
//                     markedBy: req.user._id,
//                   },
//                 },
//               },
//             };
//           })
//       : [];

//     if (externalOverflow.length > 0) {
//       return res.status(400).json({
//         success: false,
//         message: `Cannot use the ${effectiveInternalMax}-internal scheme: ${externalOverflow.length} student(s) already have an External mark above ${externalMax}. Correct those marks first.`,
//       });
//     }

//     const operations = [...recordOps, ...recalcOps];

//     if (operations.length > 0) {
//       await Marks.bulkWrite(operations);
//     }

//     return res.status(200).json({
//       success: true,
//       message:
//         records.length > 0
//           ? `Marks saved for ${records.length} student(s).`
//           : operations.length > 0
//             ? `Marks scheme updated for ${operations.length} student(s).`
//             : "Marks scheme updated.",
//     });
//   } catch (error) {
//     console.error(error);

//     if (error.code === 11000) {
//       return res.status(409).json({
//         success: false,
//         message: "Duplicate marks entry detected.",
//       });
//     }

//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };

// export const getSectionSubjectMarks = async (req, res) => {
//   try {
//     const { section, subject } = req.query;

//     if (!section || !subject) {
//       return res.status(400).json({
//         success: false,
//         message: "Section and subject are required.",
//       });
//     }

//     const {
//       error,
//       status,
//       section: sectionDoc,
//     } = await ensureCanAccessMarks(section, subject, req.user);

//     if (error) {
//       return res.status(status).json({ success: false, message: error });
//     }

//     const marks = await Marks.find({
//       section,
//       subject,
//       semester: sectionDoc.semester,
//     }).lean();

//     return res.status(200).json({
//       success: true,
//       data: marks,
//     });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };

// const mapMarksSubjectEntry = (m) => ({
//   subject: m.subject,
//   assignment1: m.assignment1,
//   assignment2: m.assignment2,
//   avgAssignment: m.avgAssignment,
//   mst1: m.mst1,
//   mst2: m.mst2,
//   avgMst2: m.avgMst2,
//   sessionalMarks: m.sessionalMarks,
//   performance: m.performance,
//   file: m.file,
//   viva: m.viva,
//   attendance: m.attendance,
//   internalMax: m.internalMax ?? null,
//   internalTotal: m.internalTotal,
//   external: m.external,
//   total: m.total,
// });

// export const getStudentMarksRecord = async (req, res) => {
//   try {
//     const { studentId } = req.params;

//     const marks = await Marks.find({ student: studentId })
//       .populate("subject", "name code subjectType")
//       .sort({ semester: 1, "subject.name": 1 })
//       .lean();

//     // Group by semester so a student dashboard can render one card per semester
//     const grouped = {};

//     marks.forEach((m) => {
//       const key = `${m.course}-${m.semester}`;

//       if (!grouped[key]) {
//         grouped[key] = {
//           course: m.course,
//           year: m.year,
//           semester: m.semester,
//           subjects: [],
//         };
//       }

//       grouped[key].subjects.push(mapMarksSubjectEntry(m));
//     });

//     const semesterWise = Object.values(grouped).sort(
//       (a, b) => a.semester - b.semester,
//     );

//     return res.status(200).json({
//       success: true,
//       data: semesterWise,
//     });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };

// // Student viewing their OWN marks — identity comes from the token, never
// // from a URL param, so no student can ever query another student's record.
// export const getMyMarksRecord = async (req, res) => {
//   try {
//     const marks = await Marks.find({ student: req.user._id })
//       .populate("subject", "name code subjectType")
//       .sort({ semester: 1, "subject.name": 1 })
//       .lean();

//     const grouped = {};

//     marks.forEach((m) => {
//       const key = `${m.course}-${m.semester}`;

//       if (!grouped[key]) {
//         grouped[key] = {
//           course: m.course,
//           year: m.year,
//           semester: m.semester,
//           subjects: [],
//         };
//       }

//       grouped[key].subjects.push(mapMarksSubjectEntry(m));
//     });

//     const semesterWise = Object.values(grouped).sort(
//       (a, b) => a.semester - b.semester,
//     );

//     return res.status(200).json({
//       success: true,
//       data: semesterWise,
//     });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };

// import Marks from "../models/marks.js";
// import Section from "../models/sections.js";
// import Subject from "../models/subject.js";
// import StudentSection from "../models/studentsection.js";
// import TimetableSlot from "../models/timetableslot.js";

// // Same permission model as Attendance: mentor owns section + created the
// // subject; teacher must have a TimetableSlot proving they teach this exact
// // section+subject combo.
// const ensureCanAccessMarks = async (sectionId, subjectId, user) => {
//   const section = await Section.findOne({
//     _id: sectionId,
//     isActive: true,
//   }).lean();

//   if (!section) {
//     return { error: "Section not found.", status: 404 };
//   }

//   const subject = await Subject.findOne({
//     _id: subjectId,
//     isActive: true,
//   }).lean();

//   if (!subject) {
//     return { error: "Subject not found.", status: 404 };
//   }

//   if (subject.course !== section.course) {
//     return {
//       error: "Subject does not belong to this section's course.",
//       status: 400,
//     };
//   }

//   if (user.role === "mentor") {
//     if (section.mentor.toString() !== user._id.toString()) {
//       return { error: "You can only manage your own section.", status: 403 };
//     }

//     if (subject.createdBy.toString() !== user._id.toString()) {
//       return { error: "You can only use subjects you created.", status: 403 };
//     }

//     return { section, subject };
//   }

//   if (user.role === "teacher") {
//     const slotExists = await TimetableSlot.findOne({
//       teacher: user._id,
//       section: sectionId,
//       subject: subjectId,
//     }).lean();

//     if (!slotExists) {
//       return {
//         error: "You are not assigned to teach this subject for this section.",
//         status: 403,
//       };
//     }

//     return { section, subject };
//   }

//   return { error: "Unauthorized.", status: 403 };
// };

// /* ---------------------------------------------------------
//    Scheme configuration
// --------------------------------------------------------- */
// // THEORY subjects can be marked on one of two schemes, chosen by the
// // mentor/teacher when saving marks. Both add up to 100.
// //
// //   40 scheme: internal 40 (assignment 10 + sessional 24 + attendance 6)
// //              sessional = round((mst1 + avgMst2) * 24 / 60)
// //              + external 60
// //   30 scheme: assignment and attendance are NOT scaled (same as 40);
// //              sessional = round((mst1 + avgMst2) * sessionalMax / 70)
// //              + external 70
// //
// // Raw entry limits (assignments 0-10, attendance 0-6, MSTs) are the same
// // in both schemes.
// // >>> If your marksheet uses different weights for 30, edit them here. <<<
// const THEORY_CONFIG = {
//   40: {
//     sessionalMax: 24,
//     sessionalDivisor: 60,
//     assignmentScale: 1,
//     attendanceScale: 1,
//     externalMax: 60,
//   },
//   30: {
//     sessionalMax: 18,
//     sessionalDivisor: 70,
//     assignmentScale: 1,
//     attendanceScale: 1,
//     externalMax: 70,
//   },
// };
// const VALID_INTERNAL_MAX = [30, 40];
// const DEFAULT_THEORY_INTERNAL_MAX = 40;

// // Practical is fixed (internal 30 + external 70) — unchanged.
// const PRACTICAL_EXTERNAL_MAX = 70;

// const MST1_MAX = 30;
// const MST2_MAX = 60;
// const ASSIGNMENT_MAX = 10;
// const ATTENDANCE_MAX = 6;
// const PRACTICAL_COMPONENT_MAX = 8; // performance / file / viva

// // Which raw keys a record may carry, per subject type — sending a
// // theory-only key for a practical subject (or vice versa) is rejected.
// const THEORY_KEYS = [
//   "mst1",
//   "mst2",
//   "assignment1",
//   "assignment2",
//   "attendance",
// ];
// const PRACTICAL_KEYS = ["performance", "file", "viva", "attendance"];
// const SHARED_KEYS = ["external"];

// const ALL_RAW_KEYS = [
//   "mst1",
//   "mst2",
//   "assignment1",
//   "assignment2",
//   "attendance",
//   "performance",
//   "file",
//   "viva",
//   "external",
// ];

// const normalizeInternalMax = (v) => {
//   const n = Number(v);
//   return VALID_INTERNAL_MAX.includes(n) ? n : DEFAULT_THEORY_INTERNAL_MAX;
// };

// const externalMaxFor = (subjectType, internalMax) =>
//   subjectType === "practical"
//     ? PRACTICAL_EXTERNAL_MAX
//     : THEORY_CONFIG[internalMax].externalMax;

// const componentLimitsFor = (subjectType, externalMax) => {
//   if (subjectType === "practical") {
//     return {
//       performance: PRACTICAL_COMPONENT_MAX,
//       file: PRACTICAL_COMPONENT_MAX,
//       viva: PRACTICAL_COMPONENT_MAX,
//       attendance: ATTENDANCE_MAX,
//       external: externalMax,
//     };
//   }
//   return {
//     mst1: MST1_MAX,
//     mst2: MST2_MAX,
//     assignment1: ASSIGNMENT_MAX,
//     assignment2: ASSIGNMENT_MAX,
//     attendance: ATTENDANCE_MAX,
//     external: externalMax,
//   };
// };

// const allowedKeysFor = (subjectType) =>
//   subjectType === "practical"
//     ? [...PRACTICAL_KEYS, ...SHARED_KEYS]
//     : [...THEORY_KEYS, ...SHARED_KEYS];

// // "ab" is only meaningful for theory's MST/Assignment fields — matches
// // the source marksheet's convention (absent in a test/assignment = 0).
// const AB_ALLOWED_KEYS = ["mst1", "mst2", "assignment1", "assignment2"];

// // null/undefined/"" means "not entered yet" — distinct from an actual 0.
// const isEmptyValue = (v) => v === null || v === undefined || v === "";

// const isAbsentValue = (v) =>
//   typeof v === "string" && v.trim().toLowerCase() === "ab";

// // Converts "ab" (any case) to 0 for the allowed keys, leaves genuine
// // empty values as null, and passes numbers through untouched.
// const normalizeValue = (key, v) => {
//   if (isEmptyValue(v)) return null;
//   if (AB_ALLOWED_KEYS.includes(key) && isAbsentValue(v)) return 0;
//   return v;
// };

// const roundHalfUp = (n) => Math.floor(n + 0.5);
// const round2 = (n) => Math.round(n * 100) / 100;

// // A record is only expected to carry the field(s) for the stage currently
// // being saved. Any key outside this subject type's allowed set is
// // rejected outright, so a practical subject can never end up with a
// // stray mst1 value, and vice versa.
// const validateRecord = (r, subjectType, externalMax) => {
//   if (!r?.student) return false;

//   const allowedKeys = allowedKeysFor(subjectType);
//   const limits = componentLimitsFor(subjectType, externalMax);

//   const hasDisallowedKey = Object.keys(r).some(
//     (key) => key !== "student" && !allowedKeys.includes(key),
//   );
//   if (hasDisallowedKey) return false;

//   return Object.entries(limits).every(([key, max]) => {
//     if (!Object.prototype.hasOwnProperty.call(r, key)) return true;
//     const v = normalizeValue(key, r[key]);
//     if (v === null) return true;
//     return typeof v === "number" && !Number.isNaN(v) && v >= 0 && v <= max;
//   });
// };

// // avgAssignment = (a1 + a2) / 2 — kept as a plain decimal, NOT rounded.
// const computeAvgAssignment = (a1, a2) => {
//   if (isEmptyValue(a1) || isEmptyValue(a2)) return null;
//   return (a1 + a2) / 2;
// };

// // avgMst2 = round(mst2 / 2) — the intermediate "2nd MST average".
// const computeAvgMst2 = (mst2) => {
//   if (isEmptyValue(mst2)) return null;
//   return roundHalfUp(mst2 / 2);
// };

// // sessionalMarks = round((mst1 + avgMst2) * sessionalMax / divisor), capped
// // at sessionalMax. 40 scheme: 24 / 60. 30 scheme: 18 / 70.
// const computeSessionalMarks = (mst1, avgMst2, sessionalMax, divisor) => {
//   if (isEmptyValue(mst1) || isEmptyValue(avgMst2)) return null;
//   const raw = roundHalfUp(((mst1 + avgMst2) * sessionalMax) / divisor);
//   return Math.min(raw, sessionalMax);
// };

// // Derives every calculated field from the merged raw values. Used both
// // for normal saves and for recalculating existing documents when the
// // scheme (30/40) changes.
// const computeStoredFields = (merged, subjectType, internalMax) => {
//   let internalTotal = null;
//   let avgAssignment = null;
//   let avgMst2 = null;
//   let sessionalMarks = null;

//   if (subjectType === "theory") {
//     const cfg = THEORY_CONFIG[internalMax];

//     avgAssignment = computeAvgAssignment(
//       merged.assignment1,
//       merged.assignment2,
//     );
//     avgMst2 = computeAvgMst2(merged.mst2);
//     sessionalMarks = computeSessionalMarks(
//       merged.mst1,
//       avgMst2,
//       cfg.sessionalMax,
//       cfg.sessionalDivisor,
//     );

//     internalTotal =
//       !isEmptyValue(avgAssignment) &&
//       !isEmptyValue(sessionalMarks) &&
//       !isEmptyValue(merged.attendance)
//         ? round2(
//             avgAssignment * cfg.assignmentScale +
//               sessionalMarks +
//               merged.attendance * cfg.attendanceScale,
//           )
//         : null;
//   } else {
//     internalTotal =
//       !isEmptyValue(merged.performance) &&
//       !isEmptyValue(merged.file) &&
//       !isEmptyValue(merged.viva) &&
//       !isEmptyValue(merged.attendance)
//         ? merged.performance + merged.file + merged.viva + merged.attendance
//         : null;
//   }

//   const total =
//     internalTotal !== null && !isEmptyValue(merged.external)
//       ? round2(internalTotal + merged.external)
//       : null;

//   return { avgAssignment, avgMst2, sessionalMarks, internalTotal, total };
// };

// export const upsertMarks = async (req, res) => {
//   try {
//     const { section, subject, records, internalMax: rawInternalMax } = req.body;

//     if (!section || !subject || !Array.isArray(records)) {
//       return res.status(400).json({
//         success: false,
//         message: "Section, subject and records are required.",
//       });
//     }

//     const {
//       error,
//       status,
//       section: sectionDoc,
//       subject: subjectDoc,
//     } = await ensureCanAccessMarks(section, subject, req.user);

//     if (error) {
//       return res.status(status).json({ success: false, message: error });
//     }

//     const subjectType =
//       subjectDoc.subjectType === "practical" ? "practical" : "theory";

//     // Scheme choice (30/40) only applies to theory; ignored for practical.
//     let requestedInternalMax = null;
//     if (subjectType === "theory" && !isEmptyValue(rawInternalMax)) {
//       const n = Number(rawInternalMax);
//       if (!VALID_INTERNAL_MAX.includes(n)) {
//         return res.status(400).json({
//           success: false,
//           message:
//             "Internal marks must be either 30 or 40 for a theory subject.",
//         });
//       }
//       requestedInternalMax = n;
//     }

//     // Empty records are only fine when the request just switches the scheme.
//     if (records.length === 0 && requestedInternalMax === null) {
//       return res.status(400).json({
//         success: false,
//         message: "Section, subject and records are required.",
//       });
//     }

//     // Every existing marks doc for this section+subject+semester — needed
//     // both for staged merging and for recalculating on a scheme change.
//     const existingDocs = await Marks.find({
//       section,
//       subject,
//       semester: sectionDoc.semester,
//     }).lean();

//     const effectiveInternalMax =
//       subjectType === "theory"
//         ? (requestedInternalMax ??
//           (existingDocs.length > 0
//             ? normalizeInternalMax(existingDocs[0].internalMax)
//             : DEFAULT_THEORY_INTERNAL_MAX))
//         : null;

//     const externalMax = externalMaxFor(subjectType, effectiveInternalMax);

//     if (!records.every((r) => validateRecord(r, subjectType, externalMax))) {
//       return res.status(400).json({
//         success: false,
//         message:
//           subjectType === "practical"
//             ? "Each record needs a valid student. Only 'performance', 'file', 'viva' (0-8 each), 'attendance' (0-6) and 'external' (0-70) are accepted for a practical subject."
//             : `Each record needs a valid student, with entered marks in range (MST1: 0-30, MST2: 0-60, Assignments: 0-10 each, Attendance: 0-6, External: 0-${externalMax}). 'ab' is accepted for MST/Assignment fields and is treated as 0.`,
//       });
//     }

//     const uniqueStudentIds = [...new Set(records.map((r) => r.student))];

//     if (uniqueStudentIds.length > 0) {
//       const validAssignments = await StudentSection.find({
//         section,
//         student: { $in: uniqueStudentIds },
//         isActive: true,
//       })
//         .select("student")
//         .lean();

//       if (validAssignments.length !== uniqueStudentIds.length) {
//         return res.status(400).json({
//           success: false,
//           message: "One or more students are not assigned to this section.",
//         });
//       }
//     }

//     const existingByStudent = new Map(
//       existingDocs.map((d) => [d.student.toString(), d]),
//     );
//     const recordStudentSet = new Set(uniqueStudentIds.map(String));

//     const schemeChanged =
//       subjectType === "theory" &&
//       existingDocs.some(
//         (d) => normalizeInternalMax(d.internalMax) !== effectiveInternalMax,
//       );

//     const externalOverflow = [];

//     // Staged saving: a request for e.g. just MST1 only carries
//     // { student, mst1 }. To avoid wiping out marks already saved for
//     // other stages, we merge with the existing document — only the
//     // field(s) actually present in this request are updated.
//     const recordOps = records.map((r) => {
//       const existing = existingByStudent.get(String(r.student)) ?? {};

//       const merged = {};
//       ALL_RAW_KEYS.forEach((key) => {
//         if (Object.prototype.hasOwnProperty.call(r, key)) {
//           merged[key] = normalizeValue(key, r[key]);
//         } else {
//           merged[key] = existing[key] ?? null;
//         }
//       });

//       if (!isEmptyValue(merged.external) && merged.external > externalMax) {
//         externalOverflow.push(r.student);
//       }

//       const derived = computeStoredFields(
//         merged,
//         subjectType,
//         effectiveInternalMax,
//       );

//       return {
//         updateOne: {
//           // Filter includes semester — keeps a promoted section's
//           // new-semester save from overwriting the OLD semester's
//           // document for the same subject.
//           filter: {
//             student: r.student,
//             section,
//             subject,
//             semester: sectionDoc.semester,
//           },
//           update: {
//             $set: {
//               student: r.student,
//               section,
//               subject,
//               course: sectionDoc.course,
//               year: sectionDoc.year,
//               semester: sectionDoc.semester,
//               ...merged,
//               ...derived,
//               ...(subjectType === "theory"
//                 ? { internalMax: effectiveInternalMax }
//                 : {}),
//               markedBy: req.user._id,
//             },
//           },
//           upsert: true,
//         },
//       };
//     });

//     // Scheme switched (e.g. 40 -> 30): students NOT in this request still
//     // have totals calculated under the old scheme, so recalculate them too.
//     const recalcOps = schemeChanged
//       ? existingDocs
//           .filter((d) => !recordStudentSet.has(d.student.toString()))
//           .map((d) => {
//             const merged = {};
//             ALL_RAW_KEYS.forEach((key) => {
//               merged[key] = d[key] ?? null;
//             });

//             if (
//               !isEmptyValue(merged.external) &&
//               merged.external > externalMax
//             ) {
//               externalOverflow.push(d.student);
//             }

//             return {
//               updateOne: {
//                 filter: { _id: d._id },
//                 update: {
//                   $set: {
//                     ...computeStoredFields(
//                       merged,
//                       subjectType,
//                       effectiveInternalMax,
//                     ),
//                     internalMax: effectiveInternalMax,
//                     markedBy: req.user._id,
//                   },
//                 },
//               },
//             };
//           })
//       : [];

//     if (externalOverflow.length > 0) {
//       return res.status(400).json({
//         success: false,
//         message: `Cannot use the ${effectiveInternalMax}-internal scheme: ${externalOverflow.length} student(s) already have an External mark above ${externalMax}. Correct those marks first.`,
//       });
//     }

//     const operations = [...recordOps, ...recalcOps];

//     if (operations.length > 0) {
//       await Marks.bulkWrite(operations);
//     }

//     return res.status(200).json({
//       success: true,
//       message:
//         records.length > 0
//           ? `Marks saved for ${records.length} student(s).`
//           : operations.length > 0
//             ? `Marks scheme updated for ${operations.length} student(s).`
//             : "Marks scheme updated.",
//     });
//   } catch (error) {
//     console.error(error);

//     if (error.code === 11000) {
//       return res.status(409).json({
//         success: false,
//         message: "Duplicate marks entry detected.",
//       });
//     }

//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };

// export const getSectionSubjectMarks = async (req, res) => {
//   try {
//     const { section, subject } = req.query;

//     if (!section || !subject) {
//       return res.status(400).json({
//         success: false,
//         message: "Section and subject are required.",
//       });
//     }

//     const {
//       error,
//       status,
//       section: sectionDoc,
//     } = await ensureCanAccessMarks(section, subject, req.user);

//     if (error) {
//       return res.status(status).json({ success: false, message: error });
//     }

//     const marks = await Marks.find({
//       section,
//       subject,
//       semester: sectionDoc.semester,
//     }).lean();

//     return res.status(200).json({
//       success: true,
//       data: marks,
//     });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };

// const mapMarksSubjectEntry = (m) => ({
//   subject: m.subject,
//   assignment1: m.assignment1,
//   assignment2: m.assignment2,
//   avgAssignment: m.avgAssignment,
//   mst1: m.mst1,
//   mst2: m.mst2,
//   avgMst2: m.avgMst2,
//   sessionalMarks: m.sessionalMarks,
//   performance: m.performance,
//   file: m.file,
//   viva: m.viva,
//   attendance: m.attendance,
//   internalMax: m.internalMax ?? null,
//   internalTotal: m.internalTotal,
//   external: m.external,
//   total: m.total,
// });

// export const getStudentMarksRecord = async (req, res) => {
//   try {
//     const { studentId } = req.params;

//     const marks = await Marks.find({ student: studentId })
//       .populate("subject", "name code subjectType")
//       .sort({ semester: 1, "subject.name": 1 })
//       .lean();

//     // Group by semester so a student dashboard can render one card per semester
//     const grouped = {};

//     marks.forEach((m) => {
//       const key = `${m.course}-${m.semester}`;

//       if (!grouped[key]) {
//         grouped[key] = {
//           course: m.course,
//           year: m.year,
//           semester: m.semester,
//           subjects: [],
//         };
//       }

//       grouped[key].subjects.push(mapMarksSubjectEntry(m));
//     });

//     const semesterWise = Object.values(grouped).sort(
//       (a, b) => a.semester - b.semester,
//     );

//     return res.status(200).json({
//       success: true,
//       data: semesterWise,
//     });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };

// // Student viewing their OWN marks — identity comes from the token, never
// // from a URL param, so no student can ever query another student's record.
// export const getMyMarksRecord = async (req, res) => {
//   try {
//     const marks = await Marks.find({ student: req.user._id })
//       .populate("subject", "name code subjectType")
//       .sort({ semester: 1, "subject.name": 1 })
//       .lean();

//     const grouped = {};

//     marks.forEach((m) => {
//       const key = `${m.course}-${m.semester}`;

//       if (!grouped[key]) {
//         grouped[key] = {
//           course: m.course,
//           year: m.year,
//           semester: m.semester,
//           subjects: [],
//         };
//       }

//       grouped[key].subjects.push(mapMarksSubjectEntry(m));
//     });

//     const semesterWise = Object.values(grouped).sort(
//       (a, b) => a.semester - b.semester,
//     );

//     return res.status(200).json({
//       success: true,
//       data: semesterWise,
//     });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };

import Marks from "../models/marks.js";
import Section from "../models/sections.js";
import Subject from "../models/subject.js";
import StudentSection from "../models/studentsection.js";
import TimetableSlot from "../models/timetableslot.js";

// Same permission model as Attendance: mentor owns section + created the
// subject; teacher must have a TimetableSlot proving they teach this exact
// section+subject combo.
const ensureCanAccessMarks = async (sectionId, subjectId, user) => {
  const section = await Section.findOne({
    _id: sectionId,
    isActive: true,
  }).lean();

  if (!section) {
    return { error: "Section not found.", status: 404 };
  }

  const subject = await Subject.findOne({
    _id: subjectId,
    isActive: true,
  }).lean();

  if (!subject) {
    return { error: "Subject not found.", status: 404 };
  }

  if (subject.course !== section.course) {
    return {
      error: "Subject does not belong to this section's course.",
      status: 400,
    };
  }

  if (user.role === "mentor") {
    if (section.mentor.toString() !== user._id.toString()) {
      return { error: "You can only manage your own section.", status: 403 };
    }

    if (subject.createdBy.toString() !== user._id.toString()) {
      return { error: "You can only use subjects you created.", status: 403 };
    }

    return { section, subject };
  }

  if (user.role === "teacher") {
    const slotExists = await TimetableSlot.findOne({
      teacher: user._id,
      section: sectionId,
      subject: subjectId,
    }).lean();

    if (!slotExists) {
      return {
        error: "You are not assigned to teach this subject for this section.",
        status: 403,
      };
    }

    return { section, subject };
  }

  return { error: "Unauthorized.", status: 403 };
};

/* ---------------------------------------------------------
   Scheme configuration
--------------------------------------------------------- */
// THEORY subjects can be marked on one of two schemes, chosen by the
// mentor/teacher when saving marks. Both add up to 100.
//
//   40 scheme: internal 40 (assignment 10 + sessional 24 + attendance 6)
//              sessional = round((mst1 + avgMst2) * 24 / 60)
//              + external 60
//   30 scheme: sessional = round((mst1 + avgMst2) * 18 / 70)
//              + external 70
const THEORY_CONFIG = {
  40: {
    sessionalMax: 24,
    sessionalDivisor: 60,
    assignmentScale: 1,
    attendanceScale: 1,
    externalMax: 60,
  },
  30: {
    sessionalMax: 18,
    sessionalDivisor: 70,
    assignmentScale: 1,
    attendanceScale: 1,
    externalMax: 70,
  },
};
const VALID_INTERNAL_MAX = [30, 40];
const DEFAULT_THEORY_INTERNAL_MAX = 40;

// PRACTICAL weightage is chosen per section+subject by the mentor/teacher
// BEFORE any marks are uploaded. Legacy documents (saved before this
// existed) fall back to the old fixed 8/8/8/6 + 70.
const DEFAULT_PRACTICAL_CONFIG = {
  internalMax: 30,
  externalMax: 70,
  performanceMax: 8,
  fileMax: 8,
  vivaMax: 8,
  attendanceMax: 6,
};
const PRACTICAL_CONFIG_KEYS = [
  "performanceMax",
  "fileMax",
  "vivaMax",
  "attendanceMax",
];

const MST1_MAX = 30;
const MST2_MAX = 60;
const ASSIGNMENT_MAX = 10;
const ATTENDANCE_MAX = 6;

// Which raw keys a record may carry, per subject type — sending a
// theory-only key for a practical subject (or vice versa) is rejected.
const THEORY_KEYS = [
  "mst1",
  "mst2",
  "assignment1",
  "assignment2",
  "attendance",
];
const PRACTICAL_KEYS = ["performance", "file", "viva", "attendance"];
const SHARED_KEYS = ["external"];

const ALL_RAW_KEYS = [
  "mst1",
  "mst2",
  "assignment1",
  "assignment2",
  "attendance",
  "performance",
  "file",
  "viva",
  "external",
];

const normalizeInternalMax = (v) => {
  const n = Number(v);
  return VALID_INTERNAL_MAX.includes(n) ? n : DEFAULT_THEORY_INTERNAL_MAX;
};

const externalMaxFor = (subjectType, internalMax, practicalConfig) =>
  subjectType === "practical"
    ? practicalConfig.externalMax
    : THEORY_CONFIG[internalMax].externalMax;

const componentLimitsFor = (subjectType, externalMax, practicalConfig) => {
  if (subjectType === "practical") {
    return {
      performance: practicalConfig.performanceMax,
      file: practicalConfig.fileMax,
      viva: practicalConfig.vivaMax,
      attendance: practicalConfig.attendanceMax,
      external: externalMax,
    };
  }
  return {
    mst1: MST1_MAX,
    mst2: MST2_MAX,
    assignment1: ASSIGNMENT_MAX,
    assignment2: ASSIGNMENT_MAX,
    attendance: ATTENDANCE_MAX,
    external: externalMax,
  };
};

const allowedKeysFor = (subjectType) =>
  subjectType === "practical"
    ? [...PRACTICAL_KEYS, ...SHARED_KEYS]
    : [...THEORY_KEYS, ...SHARED_KEYS];

// "ab" is only meaningful for theory's MST/Assignment fields — matches
// the source marksheet's convention (absent in a test/assignment = 0).
const AB_ALLOWED_KEYS = ["mst1", "mst2", "assignment1", "assignment2"];

// null/undefined/"" means "not entered yet" — distinct from an actual 0.
const isEmptyValue = (v) => v === null || v === undefined || v === "";

const isAbsentValue = (v) =>
  typeof v === "string" && v.trim().toLowerCase() === "ab";

// Converts "ab" (any case) to 0 for the allowed keys, leaves genuine
// empty values as null, and passes numbers through untouched.
const normalizeValue = (key, v) => {
  if (isEmptyValue(v)) return null;
  if (AB_ALLOWED_KEYS.includes(key) && isAbsentValue(v)) return 0;
  return v;
};

const roundHalfUp = (n) => Math.floor(n + 0.5);
const round2 = (n) => Math.round(n * 100) / 100;

/* ---------------------------------------------------------
   Practical weightage helpers
--------------------------------------------------------- */
// Stored config of a marks doc, or the legacy default when absent.
const practicalConfigOf = (doc) =>
  doc?.practicalConfig?.internalMax
    ? doc.practicalConfig
    : DEFAULT_PRACTICAL_CONFIG;

const samePracticalConfig = (a, b) =>
  a.internalMax === b.internalMax &&
  a.externalMax === b.externalMax &&
  PRACTICAL_CONFIG_KEYS.every((k) => a[k] === b[k]);

// Validates the weightage sent by the client.
const parsePracticalConfig = (raw) => {
  if (!raw || typeof raw !== "object") {
    return { error: "Invalid practical weightage." };
  }

  const nums = {};
  for (const k of [...PRACTICAL_CONFIG_KEYS, "internalMax", "externalMax"]) {
    const n = Number(raw[k]);
    if (!Number.isFinite(n) || n <= 0) {
      return { error: "Every weightage value must be greater than 0." };
    }
    nums[k] = round2(n);
  }

  const sum = round2(PRACTICAL_CONFIG_KEYS.reduce((s, k) => s + nums[k], 0));
  if (sum !== nums.internalMax) {
    return {
      error: `Performance + File + Viva + Attendance (${sum}) must equal Internal (${nums.internalMax}).`,
    };
  }

  if (nums.internalMax > 100 || nums.externalMax > 100) {
    return { error: "Internal and External can each be at most 100." };
  }

  return { config: nums };
};

// A record is only expected to carry the field(s) for the stage currently
// being saved. Any key outside this subject type's allowed set is
// rejected outright, so a practical subject can never end up with a
// stray mst1 value, and vice versa.
const validateRecord = (r, subjectType, externalMax, practicalConfig) => {
  if (!r?.student) return false;

  const allowedKeys = allowedKeysFor(subjectType);
  const limits = componentLimitsFor(subjectType, externalMax, practicalConfig);

  const hasDisallowedKey = Object.keys(r).some(
    (key) => key !== "student" && !allowedKeys.includes(key),
  );
  if (hasDisallowedKey) return false;

  return Object.entries(limits).every(([key, max]) => {
    if (!Object.prototype.hasOwnProperty.call(r, key)) return true;
    const v = normalizeValue(key, r[key]);
    if (v === null) return true;
    return typeof v === "number" && !Number.isNaN(v) && v >= 0 && v <= max;
  });
};

// avgAssignment = (a1 + a2) / 2 — kept as a plain decimal, NOT rounded.
const computeAvgAssignment = (a1, a2) => {
  if (isEmptyValue(a1) || isEmptyValue(a2)) return null;
  return (a1 + a2) / 2;
};

// avgMst2 = round(mst2 / 2) — the intermediate "2nd MST average".
const computeAvgMst2 = (mst2) => {
  if (isEmptyValue(mst2)) return null;
  return roundHalfUp(mst2 / 2);
};

// sessionalMarks = round((mst1 + avgMst2) * sessionalMax / divisor), capped
// at sessionalMax. 40 scheme: 24 / 60. 30 scheme: 18 / 70.
const computeSessionalMarks = (mst1, avgMst2, sessionalMax, divisor) => {
  if (isEmptyValue(mst1) || isEmptyValue(avgMst2)) return null;
  const raw = roundHalfUp(((mst1 + avgMst2) * sessionalMax) / divisor);
  return Math.min(raw, sessionalMax);
};

// Derives every calculated field from the merged raw values. Used both
// for normal saves and for recalculating existing documents when the
// scheme / weightage changes.
const computeStoredFields = (merged, subjectType, internalMax) => {
  let internalTotal = null;
  let avgAssignment = null;
  let avgMst2 = null;
  let sessionalMarks = null;

  if (subjectType === "theory") {
    const cfg = THEORY_CONFIG[internalMax];

    avgAssignment = computeAvgAssignment(
      merged.assignment1,
      merged.assignment2,
    );
    avgMst2 = computeAvgMst2(merged.mst2);
    sessionalMarks = computeSessionalMarks(
      merged.mst1,
      avgMst2,
      cfg.sessionalMax,
      cfg.sessionalDivisor,
    );

    internalTotal =
      !isEmptyValue(avgAssignment) &&
      !isEmptyValue(sessionalMarks) &&
      !isEmptyValue(merged.attendance)
        ? round2(
            avgAssignment * cfg.assignmentScale +
              sessionalMarks +
              merged.attendance * cfg.attendanceScale,
          )
        : null;
  } else {
    internalTotal =
      !isEmptyValue(merged.performance) &&
      !isEmptyValue(merged.file) &&
      !isEmptyValue(merged.viva) &&
      !isEmptyValue(merged.attendance)
        ? round2(
            merged.performance + merged.file + merged.viva + merged.attendance,
          )
        : null;
  }

  const total =
    internalTotal !== null && !isEmptyValue(merged.external)
      ? round2(internalTotal + merged.external)
      : null;

  return { avgAssignment, avgMst2, sessionalMarks, internalTotal, total };
};

export const upsertMarks = async (req, res) => {
  try {
    const {
      section,
      subject,
      records,
      internalMax: rawInternalMax,
      practicalConfig: rawPracticalConfig,
    } = req.body;

    if (!section || !subject || !Array.isArray(records)) {
      return res.status(400).json({
        success: false,
        message: "Section, subject and records are required.",
      });
    }

    const {
      error,
      status,
      section: sectionDoc,
      subject: subjectDoc,
    } = await ensureCanAccessMarks(section, subject, req.user);

    if (error) {
      return res.status(status).json({ success: false, message: error });
    }

    const subjectType =
      subjectDoc.subjectType === "practical" ? "practical" : "theory";

    // Theory scheme choice (30/40) — ignored for practical.
    let requestedInternalMax = null;
    if (subjectType === "theory" && !isEmptyValue(rawInternalMax)) {
      const n = Number(rawInternalMax);
      if (!VALID_INTERNAL_MAX.includes(n)) {
        return res.status(400).json({
          success: false,
          message:
            "Internal marks must be either 30 or 40 for a theory subject.",
        });
      }
      requestedInternalMax = n;
    }

    // Practical weightage — ignored for theory.
    let requestedPracticalConfig = null;
    if (subjectType === "practical" && !isEmptyValue(rawPracticalConfig)) {
      const parsed = parsePracticalConfig(rawPracticalConfig);
      if (parsed.error) {
        return res.status(400).json({ success: false, message: parsed.error });
      }
      requestedPracticalConfig = parsed.config;
    }

    // Empty records are only fine when the request just switches the
    // scheme / weightage.
    if (
      records.length === 0 &&
      requestedInternalMax === null &&
      requestedPracticalConfig === null
    ) {
      return res.status(400).json({
        success: false,
        message: "Section, subject and records are required.",
      });
    }

    // Every existing marks doc for this section+subject+semester — needed
    // both for staged merging and for recalculating on a scheme change.
    const existingDocs = await Marks.find({
      section,
      subject,
      semester: sectionDoc.semester,
    }).lean();

    const effectiveInternalMax =
      subjectType === "theory"
        ? (requestedInternalMax ??
          (existingDocs.length > 0
            ? normalizeInternalMax(existingDocs[0].internalMax)
            : DEFAULT_THEORY_INTERNAL_MAX))
        : null;

    // Practical: the weightage MUST be decided before the first marks are
    // saved. Either it comes with this request, or it already exists.
    let effectivePracticalConfig = null;
    if (subjectType === "practical") {
      effectivePracticalConfig =
        requestedPracticalConfig ??
        (existingDocs.length > 0 ? practicalConfigOf(existingDocs[0]) : null);

      if (!effectivePracticalConfig) {
        return res.status(400).json({
          success: false,
          message:
            "Set the practical weightage (Internal/External and component maximums) before uploading marks.",
        });
      }
    }

    const externalMax = externalMaxFor(
      subjectType,
      effectiveInternalMax,
      effectivePracticalConfig,
    );

    if (
      !records.every((r) =>
        validateRecord(r, subjectType, externalMax, effectivePracticalConfig),
      )
    ) {
      const pc = effectivePracticalConfig;
      return res.status(400).json({
        success: false,
        message:
          subjectType === "practical"
            ? `Each record needs a valid student. Only 'performance' (0-${pc.performanceMax}), 'file' (0-${pc.fileMax}), 'viva' (0-${pc.vivaMax}), 'attendance' (0-${pc.attendanceMax}) and 'external' (0-${pc.externalMax}) are accepted for this practical subject.`
            : `Each record needs a valid student, with entered marks in range (MST1: 0-30, MST2: 0-60, Assignments: 0-10 each, Attendance: 0-6, External: 0-${externalMax}). 'ab' is accepted for MST/Assignment fields and is treated as 0.`,
      });
    }

    const uniqueStudentIds = [...new Set(records.map((r) => r.student))];

    if (uniqueStudentIds.length > 0) {
      const validAssignments = await StudentSection.find({
        section,
        student: { $in: uniqueStudentIds },
        isActive: true,
      })
        .select("student")
        .lean();

      if (validAssignments.length !== uniqueStudentIds.length) {
        return res.status(400).json({
          success: false,
          message: "One or more students are not assigned to this section.",
        });
      }
    }

    const existingByStudent = new Map(
      existingDocs.map((d) => [d.student.toString(), d]),
    );
    const recordStudentSet = new Set(uniqueStudentIds.map(String));

    const schemeChanged =
      subjectType === "theory" &&
      existingDocs.some(
        (d) => normalizeInternalMax(d.internalMax) !== effectiveInternalMax,
      );

    const configChanged =
      subjectType === "practical" &&
      existingDocs.some(
        (d) =>
          !samePracticalConfig(practicalConfigOf(d), effectivePracticalConfig),
      );

    const needsRecalc = schemeChanged || configChanged;

    // Any already-saved mark above the (possibly new) limit blocks the save.
    const limits = componentLimitsFor(
      subjectType,
      externalMax,
      effectivePracticalConfig,
    );
    const overflowStudents = new Set();
    const checkOverflow = (merged, studentId) => {
      const exceeds = Object.entries(limits).some(
        ([key, max]) => !isEmptyValue(merged[key]) && merged[key] > max,
      );
      if (exceeds) overflowStudents.add(String(studentId));
    };

    const practicalExtra =
      subjectType === "practical"
        ? { practicalConfig: effectivePracticalConfig }
        : {};

    // Staged saving: a request for e.g. just MST1 only carries
    // { student, mst1 }. To avoid wiping out marks already saved for
    // other stages, we merge with the existing document — only the
    // field(s) actually present in this request are updated.
    const recordOps = records.map((r) => {
      const existing = existingByStudent.get(String(r.student)) ?? {};

      const merged = {};
      ALL_RAW_KEYS.forEach((key) => {
        if (Object.prototype.hasOwnProperty.call(r, key)) {
          merged[key] = normalizeValue(key, r[key]);
        } else {
          merged[key] = existing[key] ?? null;
        }
      });

      checkOverflow(merged, r.student);

      const derived = computeStoredFields(
        merged,
        subjectType,
        effectiveInternalMax,
      );

      return {
        updateOne: {
          // Filter includes semester — keeps a promoted section's
          // new-semester save from overwriting the OLD semester's
          // document for the same subject.
          filter: {
            student: r.student,
            section,
            subject,
            semester: sectionDoc.semester,
          },
          update: {
            $set: {
              student: r.student,
              section,
              subject,
              course: sectionDoc.course,
              year: sectionDoc.year,
              semester: sectionDoc.semester,
              ...merged,
              ...derived,
              ...(subjectType === "theory"
                ? { internalMax: effectiveInternalMax }
                : {}),
              ...practicalExtra,
              markedBy: req.user._id,
            },
          },
          upsert: true,
        },
      };
    });

    // Scheme / weightage changed: students NOT in this request still have
    // totals calculated under the old setup, so re-stamp (and re-check)
    // them too.
    const recalcOps = needsRecalc
      ? existingDocs
          .filter((d) => !recordStudentSet.has(d.student.toString()))
          .map((d) => {
            const merged = {};
            ALL_RAW_KEYS.forEach((key) => {
              merged[key] = d[key] ?? null;
            });

            checkOverflow(merged, d.student);

            return {
              updateOne: {
                filter: { _id: d._id },
                update: {
                  $set: {
                    ...computeStoredFields(
                      merged,
                      subjectType,
                      effectiveInternalMax,
                    ),
                    ...(subjectType === "theory"
                      ? { internalMax: effectiveInternalMax }
                      : {}),
                    ...practicalExtra,
                    markedBy: req.user._id,
                  },
                },
              },
            };
          })
      : [];

    if (overflowStudents.size > 0) {
      return res.status(400).json({
        success: false,
        message:
          subjectType === "practical"
            ? `Cannot apply this weightage: ${overflowStudents.size} student(s) already have a mark above the new maximum. Correct those marks first.`
            : `Cannot use the ${effectiveInternalMax}-internal scheme: ${overflowStudents.size} student(s) already have an External mark above ${externalMax}. Correct those marks first.`,
      });
    }

    const operations = [...recordOps, ...recalcOps];

    if (operations.length > 0) {
      await Marks.bulkWrite(operations);
    }

    return res.status(200).json({
      success: true,
      message:
        records.length > 0
          ? `Marks saved for ${records.length} student(s).`
          : operations.length > 0
            ? `Marks scheme updated for ${operations.length} student(s).`
            : "Marks scheme updated.",
    });
  } catch (error) {
    console.error(error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate marks entry detected.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const getSectionSubjectMarks = async (req, res) => {
  try {
    const { section, subject } = req.query;

    if (!section || !subject) {
      return res.status(400).json({
        success: false,
        message: "Section and subject are required.",
      });
    }

    const {
      error,
      status,
      section: sectionDoc,
    } = await ensureCanAccessMarks(section, subject, req.user);

    if (error) {
      return res.status(status).json({ success: false, message: error });
    }

    const marks = await Marks.find({
      section,
      subject,
      semester: sectionDoc.semester,
    }).lean();

    return res.status(200).json({
      success: true,
      data: marks,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

const mapMarksSubjectEntry = (m) => ({
  subject: m.subject,
  assignment1: m.assignment1,
  assignment2: m.assignment2,
  avgAssignment: m.avgAssignment,
  mst1: m.mst1,
  mst2: m.mst2,
  avgMst2: m.avgMst2,
  sessionalMarks: m.sessionalMarks,
  performance: m.performance,
  file: m.file,
  viva: m.viva,
  attendance: m.attendance,
  internalMax: m.internalMax ?? null,
  practicalConfig: m.practicalConfig ?? null,
  internalTotal: m.internalTotal,
  external: m.external,
  total: m.total,
});

export const getStudentMarksRecord = async (req, res) => {
  try {
    const { studentId } = req.params;

    const marks = await Marks.find({ student: studentId })
      .populate("subject", "name code subjectType")
      .sort({ semester: 1, "subject.name": 1 })
      .lean();

    // Group by semester so a student dashboard can render one card per semester
    const grouped = {};

    marks.forEach((m) => {
      const key = `${m.course}-${m.semester}`;

      if (!grouped[key]) {
        grouped[key] = {
          course: m.course,
          year: m.year,
          semester: m.semester,
          subjects: [],
        };
      }

      grouped[key].subjects.push(mapMarksSubjectEntry(m));
    });

    const semesterWise = Object.values(grouped).sort(
      (a, b) => a.semester - b.semester,
    );

    return res.status(200).json({
      success: true,
      data: semesterWise,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

// Student viewing their OWN marks — identity comes from the token, never
// from a URL param, so no student can ever query another student's record.
export const getMyMarksRecord = async (req, res) => {
  try {
    const marks = await Marks.find({ student: req.user._id })
      .populate("subject", "name code subjectType")
      .sort({ semester: 1, "subject.name": 1 })
      .lean();

    const grouped = {};

    marks.forEach((m) => {
      const key = `${m.course}-${m.semester}`;

      if (!grouped[key]) {
        grouped[key] = {
          course: m.course,
          year: m.year,
          semester: m.semester,
          subjects: [],
        };
      }

      grouped[key].subjects.push(mapMarksSubjectEntry(m));
    });

    const semesterWise = Object.values(grouped).sort(
      (a, b) => a.semester - b.semester,
    );

    return res.status(200).json({
      success: true,
      data: semesterWise,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};