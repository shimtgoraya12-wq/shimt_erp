// import Attendance from "../models/attendance.js";
// import Section from "../models/sections.js";
// import Subject from "../models/subject.js";
// import StudentSection from "../models/studentsection.js";
// import TimetableSlot from "../models/timetableslot.js";

// const DAY_MAP = {
//   0: null, // Sunday — no classes
//   1: "Mon",
//   2: "Tue",
//   3: "Wed",
//   4: "Thu",
//   5: "Fri",
//   6: "Sat",
// };

// // Must match the `period` min/max in the Attendance schema.
// const MAX_PERIOD = 8;

// const normalizeDate = (rawDate) => {
//   const d = new Date(rawDate);
//   d.setHours(0, 0, 0, 0);
//   return d;
// };

// const getDayLabel = (rawDate) => DAY_MAP[new Date(rawDate).getDay()];

// // Single source of truth for "can this user mark/view attendance for this
// // section+subject". Mentor: owns the section AND created the subject.
// // Teacher: has a TimetableSlot proving they actually teach this exact
// // section+subject combo (at least once, somewhere in the timetable).
// const ensureCanAccessAttendance = async (sectionId, subjectId, user) => {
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
//       return {
//         error: "You can only use subjects you created.",
//         status: 403,
//       };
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

// // Confirms this exact section+subject+day+period is actually markable.
// //
// // - MENTOR: mentors own the section and created the subject (already
// //   verified in ensureCanAccessAttendance), so they are NOT restricted by
// //   the timetable at all — they can mark any valid period. We only sanity
// //   check that `period` is a real number in range.
// // - TEACHER: must have a TimetableSlot for this exact section+subject+
// //   day+period, and it must be THEIR slot. This is what stops attendance
// //   being marked for a period that was never scheduled for them, and is
// //   what makes multiple same-day lectures individually markable (each
// //   period is validated and stored separately via the period field).
// const ensureValidPeriod = async (sectionId, subjectId, day, period, user) => {
//   if (!Number.isInteger(period) || period < 1 || period > MAX_PERIOD) {
//     return {
//       error: `Period must be a whole number between 1 and ${MAX_PERIOD}.`,
//       status: 400,
//     };
//   }

//   if (user.role === "mentor") {
//     return { slot: null };
//   }

//   const slot = await TimetableSlot.findOne({
//     section: sectionId,
//     subject: subjectId,
//     day,
//     period,
//   }).lean();

//   if (!slot) {
//     return {
//       error:
//         "No lecture scheduled for this subject at this period on this day.",
//       status: 400,
//     };
//   }

//   if (slot.teacher.toString() !== user._id.toString()) {
//     return { error: "This period is not assigned to you.", status: 403 };
//   }

//   return { slot };
// };

// export const markAttendance = async (req, res) => {
//   try {
//     const { section, subject, date, period, records } = req.body;

//     if (
//       !section ||
//       !subject ||
//       !date ||
//       period === undefined ||
//       period === null ||
//       !Array.isArray(records) ||
//       records.length === 0
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Section, subject, date, period and records are required.",
//       });
//     }

//     const {
//       error,
//       status,
//       section: sectionDoc,
//     } = await ensureCanAccessAttendance(section, subject, req.user);

//     if (error) {
//       return res.status(status).json({ success: false, message: error });
//     }

//     const day = getDayLabel(date);

//     if (!day) {
//       return res.status(400).json({
//         success: false,
//         message: "No classes are scheduled on Sunday.",
//       });
//     }

//     const numericPeriod = Number(period);

//     const periodCheck = await ensureValidPeriod(
//       section,
//       subject,
//       day,
//       numericPeriod,
//       req.user,
//     );

//     if (periodCheck.error) {
//       return res
//         .status(periodCheck.status)
//         .json({ success: false, message: periodCheck.error });
//     }

//     const allowedStatus = ["present", "absent", "leave"];
//     const hasInvalidStatus = records.some(
//       (r) => !r?.student || !allowedStatus.includes(r?.status),
//     );

//     if (hasInvalidStatus) {
//       return res.status(400).json({
//         success: false,
//         message: "Each record needs a valid student and status.",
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

//     const normalizedDate = normalizeDate(date);

//     // Snapshot the section's course/year/semester AT MARK TIME — this is
//     // what keeps old attendance correctly tagged to its original semester
//     // even after the mentor later promotes the section to a new one.
//     const attendance = await Attendance.findOneAndUpdate(
//       { section, subject, date: normalizedDate, period: numericPeriod },
//       {
//         section,
//         subject,
//         date: normalizedDate,
//         day,
//         period: numericPeriod,
//         markedBy: req.user._id,
//         course: sectionDoc.course,
//         year: sectionDoc.year,
//         semester: sectionDoc.semester,
//         records,
//       },
//       { new: true, upsert: true, runValidators: true },
//     );

//     return res.status(200).json({
//       success: true,
//       message: "Attendance saved successfully.",
//       data: attendance,
//     });
//   } catch (error) {
//     console.error(error);

//     if (error.code === 11000) {
//       return res.status(409).json({
//         success: false,
//         message: "Attendance for this period already exists.",
//       });
//     }

//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };

// // Which periods can be marked on the given date — used by the frontend to
// // show a period picker before marking, and to flag which periods are
// // already marked so a mentor/teacher doesn't re-mark blindly.
// //
// // Both roles see the section's ACTUAL timetable slots for this
// // subject+day:
// // - TEACHER: only the slots assigned to them (they can only mark their
// //   own lectures).
// // - MENTOR: every slot for this section+subject+day regardless of which
// //   teacher it's assigned to — mentors aren't restricted by the timetable
// //   when marking (see ensureValidPeriod), this is purely so the picker
// //   reflects real scheduled periods instead of an arbitrary 1..MAX_PERIOD
// //   list.
// export const getAvailablePeriods = async (req, res) => {
//   try {
//     const { section, subject, date } = req.query;

//     if (!section || !subject || !date) {
//       return res.status(400).json({
//         success: false,
//         message: "Section, subject and date are required.",
//       });
//     }

//     const { error, status } = await ensureCanAccessAttendance(
//       section,
//       subject,
//       req.user,
//     );

//     if (error) {
//       return res.status(status).json({ success: false, message: error });
//     }

//     const day = getDayLabel(date);

//     if (!day) {
//       return res
//         .status(200)
//         .json({ success: true, data: { day: null, periods: [] } });
//     }

//     const normalizedDate = normalizeDate(date);

//     const slotFilter = { section, subject, day };

//     if (req.user.role === "teacher") {
//       slotFilter.teacher = req.user._id;
//     }

//     const slots = await TimetableSlot.find(slotFilter).sort("period").lean();

//     const marked = await Attendance.find({
//       section,
//       subject,
//       date: normalizedDate,
//       period: { $in: slots.map((s) => s.period) },
//     })
//       .select("period")
//       .lean();

//     const markedPeriods = new Set(marked.map((m) => m.period));

//     const periods = slots.map((s) => ({
//       period: s.period,
//       location: s.location ?? null,
//       isMarked: markedPeriods.has(s.period),
//     }));

//     return res.status(200).json({
//       success: true,
//       data: { day, periods },
//     });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };

// export const getAttendanceByDate = async (req, res) => {
//   try {
//     const { section, subject, date, period } = req.query;

//     if (!section || !subject || !date || !period) {
//       return res.status(400).json({
//         success: false,
//         message: "Section, subject, date and period are required.",
//       });
//     }

//     const {
//       error,
//       status,
//       section: sectionDoc,
//     } = await ensureCanAccessAttendance(section, subject, req.user);

//     if (error) {
//       return res.status(status).json({ success: false, message: error });
//     }

//     const normalizedDate = normalizeDate(date);

//     // Scoped to the section's CURRENT semester so a promoted section never
//     // shows a stale sheet from its previous semester for "today".
//     const attendance = await Attendance.findOne({
//       section,
//       subject,
//       date: normalizedDate,
//       period: Number(period),
//       semester: sectionDoc.semester,
//     }).lean();

//     return res.status(200).json({
//       success: true,
//       data: attendance ?? null,
//     });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };

// export const getAttendanceHistory = async (req, res) => {
//   try {
//     const { section, subject, page = 1, limit = 10 } = req.query;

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
//     } = await ensureCanAccessAttendance(section, subject, req.user);

//     if (error) {
//       return res.status(status).json({ success: false, message: error });
//     }

//     const pageNum = Math.max(parseInt(page) || 1, 1);
//     const limitNum = Math.min(parseInt(limit) || 10, 50);

//     // Only the section's CURRENT semester's sheets — old semesters (before
//     // a promotion) stay out of this "recent sheets" view automatically.
//     const filter = { section, subject, semester: sectionDoc.semester };

//     const totalRecords = await Attendance.countDocuments(filter);

//     const history = await Attendance.find(filter)
//       .sort("-date -period")
//       .skip((pageNum - 1) * limitNum)
//       .limit(limitNum)
//       .select("date period records")
//       .lean();

//     const summarized = history.map((h) => ({
//       _id: h._id,
//       date: h.date,
//       period: h.period,
//       totalStudents: h.records.length,
//       presentCount: h.records.filter((r) => r.status === "present").length,
//       absentCount: h.records.filter((r) => r.status === "absent").length,
//       leaveCount: h.records.filter((r) => r.status === "leave").length,
//     }));

//     return res.status(200).json({
//       success: true,
//       data: summarized,
//       pagination: {
//         totalRecords,
//         totalPages: Math.ceil(totalRecords / limitNum),
//         currentPage: pageNum,
//         hasNext: pageNum < Math.ceil(totalRecords / limitNum),
//         hasPrev: pageNum > 1,
//       },
//     });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };

// // Student viewing their OWN attendance with complete date+period-wise
// // history included, grouped by SEMESTER SNAPSHOT (not the section's live
// // semester) — this is what makes each semester's history stay correct
// // forever, even after the section is later promoted to a new semester.
// // Each lecture period counts as its own entry, so two periods of the same
// // subject on the same day correctly contribute two separate counts.
// export const getMyAttendanceRecord = async (req, res) => {
//   try {
//     const studentId = req.user._id;

//     const attendanceDocs = await Attendance.find({
//       "records.student": studentId,
//     })
//       .populate("subject", "name code")
//       .sort("-date -period")
//       .lean();

//     const grouped = {};

//     attendanceDocs.forEach((doc) => {
//       if (!doc.subject) return; // subject was deleted — skip safely

//       const myRecord = doc.records.find(
//         (r) => r.student.toString() === studentId.toString(),
//       );

//       if (!myRecord) return;

//       // Use the snapshot taken at mark-time — NOT a populated section's
//       // current semester, which would be wrong after a promotion.
//       const semesterKey = `${doc.course}-${doc.semester}`;
//       const subjectKey = doc.subject._id.toString();

//       if (!grouped[semesterKey]) {
//         grouped[semesterKey] = {
//           course: doc.course,
//           year: doc.year,
//           semester: doc.semester,
//           subjects: {},
//         };
//       }

//       if (!grouped[semesterKey].subjects[subjectKey]) {
//         grouped[semesterKey].subjects[subjectKey] = {
//           subject: doc.subject,
//           present: 0,
//           absent: 0,
//           leave: 0,
//           history: [], // date+period-wise record
//         };
//       }

//       grouped[semesterKey].subjects[subjectKey][myRecord.status] += 1;

//       grouped[semesterKey].subjects[subjectKey].history.push({
//         date: doc.date,
//         period: doc.period,
//         status: myRecord.status,
//       });
//     });

//     const semesterWise = Object.values(grouped)
//       .map((sem) => ({
//         course: sem.course,
//         year: sem.year,
//         semester: sem.semester,
//         subjects: Object.values(sem.subjects).map((s) => {
//           const countedTotal = s.present + s.absent;
//           const percentage =
//             countedTotal > 0 ? Math.round((s.present / countedTotal) * 100) : 0;

//           return {
//             subject: s.subject,
//             present: s.present,
//             absent: s.absent,
//             leave: s.leave,
//             totalClasses: s.present + s.absent + s.leave,
//             percentage,
//             history: s.history,
//           };
//         }),
//       }))
//       .sort((a, b) => a.semester - b.semester);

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


import Attendance from "../models/attendance.js";
import Section from "../models/sections.js";
import Subject from "../models/subject.js";
import StudentSection from "../models/studentsection.js";
import TimetableSlot from "../models/timetableslot.js";
import { getApprovedLeaveStudentIds } from "./leaverequest.js";
const DAY_MAP = {
  0: null, // Sunday — no classes
  1: "Mon",
  2: "Tue",
  3: "Wed",
  4: "Thu",
  5: "Fri",
  6: "Sat",
};



// Must match the `period` min/max in the Attendance schema.
const MAX_PERIOD = 8;

const normalizeDate = (rawDate) => {
  const d = new Date(rawDate);
  d.setHours(0, 0, 0, 0);
  return d;
};

const getDayLabel = (rawDate) => DAY_MAP[new Date(rawDate).getDay()];

// Single source of truth for "can this user mark/view attendance for this
// section+subject". Mentor: owns the section AND created the subject.
// Teacher: has a TimetableSlot proving they actually teach this exact
// section+subject combo (at least once, somewhere in the timetable).
const ensureCanAccessAttendance = async (sectionId, subjectId, user) => {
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
      return {
        error: "You can only use subjects you created.",
        status: 403,
      };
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

// Confirms this exact section+subject+day+period is actually markable.
//
// - MENTOR: mentors own the section and created the subject (already
//   verified in ensureCanAccessAttendance), so they are NOT restricted by
//   the timetable at all — they can mark any valid period. We only sanity
//   check that `period` is a real number in range.
// - TEACHER: must have a TimetableSlot for this exact section+subject+
//   day+period, and it must be THEIR slot. This is what stops attendance
//   being marked for a period that was never scheduled for them, and is
//   what makes multiple same-day lectures individually markable (each
//   period is validated and stored separately via the period field).
const ensureValidPeriod = async (sectionId, subjectId, day, period, user) => {
  if (!Number.isInteger(period) || period < 1 || period > MAX_PERIOD) {
    return {
      error: `Period must be a whole number between 1 and ${MAX_PERIOD}.`,
      status: 400,
    };
  }

  if (user.role === "mentor") {
    return { slot: null };
  }

  const slot = await TimetableSlot.findOne({
    section: sectionId,
    subject: subjectId,
    day,
    period,
  }).lean();

  if (!slot) {
    return {
      error:
        "No lecture scheduled for this subject at this period on this day.",
      status: 400,
    };
  }

  if (slot.teacher.toString() !== user._id.toString()) {
    return { error: "This period is not assigned to you.", status: 403 };
  }

  return { slot };
};

export const markAttendance = async (req, res) => {
  try {
    const { section, subject, date, period, records } = req.body;

    if (
      !section ||
      !subject ||
      !date ||
      period === undefined ||
      period === null ||
      !Array.isArray(records) ||
      records.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Section, subject, date, period and records are required.",
      });
    }

    const {
      error,
      status,
      section: sectionDoc,
    } = await ensureCanAccessAttendance(section, subject, req.user);

    if (error) {
      return res.status(status).json({ success: false, message: error });
    }

    const day = getDayLabel(date);

    if (!day) {
      return res.status(400).json({
        success: false,
        message: "No classes are scheduled on Sunday.",
      });
    }

    const numericPeriod = Number(period);

    const periodCheck = await ensureValidPeriod(
      section,
      subject,
      day,
      numericPeriod,
      req.user,
    );

    if (periodCheck.error) {
      return res
        .status(periodCheck.status)
        .json({ success: false, message: periodCheck.error });
    }

    const allowedStatus = ["present", "absent", "leave"];
    const hasInvalidStatus = records.some(
      (r) => !r?.student || !allowedStatus.includes(r?.status),
    );

    if (hasInvalidStatus) {
      return res.status(400).json({
        success: false,
        message: "Each record needs a valid student and status.",
      });
    }

    const uniqueStudentIds = [...new Set(records.map((r) => r.student))];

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

    const normalizedDate = normalizeDate(date);

    // Auto-override: any student with an approved leave covering this
    // date gets forced to "leave" — even if the teacher marked them
    // absent/present. This is what makes leave apply automatically
    // without the teacher having to remember to change it manually.
    const leaveStudentIds = await getApprovedLeaveStudentIds(
      section,
      normalizedDate,
    );

    const finalRecords = records.map((r) =>
      leaveStudentIds.has(r.student.toString()) ? { ...r, status: "leave" } : r,
    );

    // Snapshot the section's course/year/semester AT MARK TIME — this is
    // what keeps old attendance correctly tagged to its original semester
    // even after the mentor later promotes the section to a new one.
    const attendance = await Attendance.findOneAndUpdate(
      { section, subject, date: normalizedDate, period: numericPeriod },
      {
        section,
        subject,
        date: normalizedDate,
        day,
        period: numericPeriod,
        markedBy: req.user._id,
        course: sectionDoc.course,
        year: sectionDoc.year,
        semester: sectionDoc.semester,
        records: finalRecords,
      },
      { new: true, upsert: true, runValidators: true },
    );

    return res.status(200).json({
      success: true,
      message: "Attendance saved successfully.",
      data: attendance,
    });
  } catch (error) {
    console.error(error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Attendance for this period already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

// Which periods can be marked on the given date — used by the frontend to
// show a period picker before marking, and to flag which periods are
// already marked so a mentor/teacher doesn't re-mark blindly.
//
// Both roles see the section's ACTUAL timetable slots for this
// subject+day:
// - TEACHER: only the slots assigned to them (they can only mark their
//   own lectures).
// - MENTOR: every slot for this section+subject+day regardless of which
//   teacher it's assigned to — mentors aren't restricted by the timetable
//   when marking (see ensureValidPeriod), this is purely so the picker
//   reflects real scheduled periods instead of an arbitrary 1..MAX_PERIOD
//   list.
export const getAvailablePeriods = async (req, res) => {
  try {
    const { section, subject, date } = req.query;

    if (!section || !subject || !date) {
      return res.status(400).json({
        success: false,
        message: "Section, subject and date are required.",
      });
    }

    const { error, status } = await ensureCanAccessAttendance(
      section,
      subject,
      req.user,
    );

    if (error) {
      return res.status(status).json({ success: false, message: error });
    }

    const day = getDayLabel(date);

    if (!day) {
      return res
        .status(200)
        .json({ success: true, data: { day: null, periods: [] } });
    }

    const normalizedDate = normalizeDate(date);

    const slotFilter = { section, subject, day };

    if (req.user.role === "teacher") {
      slotFilter.teacher = req.user._id;
    }

    const slots = await TimetableSlot.find(slotFilter).sort("period").lean();

    const marked = await Attendance.find({
      section,
      subject,
      date: normalizedDate,
      period: { $in: slots.map((s) => s.period) },
    })
      .select("period")
      .lean();

    const markedPeriods = new Set(marked.map((m) => m.period));

    const periods = slots.map((s) => ({
      period: s.period,
      location: s.location ?? null,
      isMarked: markedPeriods.has(s.period),
    }));

    return res.status(200).json({
      success: true,
      data: { day, periods },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const getAttendanceByDate = async (req, res) => {
  try {
    const { section, subject, date, period } = req.query;

    if (!section || !subject || !date || !period) {
      return res.status(400).json({
        success: false,
        message: "Section, subject, date and period are required.",
      });
    }

    const {
      error,
      status,
      section: sectionDoc,
    } = await ensureCanAccessAttendance(section, subject, req.user);

    if (error) {
      return res.status(status).json({ success: false, message: error });
    }

    const normalizedDate = normalizeDate(date);

    // Scoped to the section's CURRENT semester so a promoted section never
    // shows a stale sheet from its previous semester for "today".
    const attendance = await Attendance.findOne({
      section,
      subject,
      date: normalizedDate,
      period: Number(period),
      semester: sectionDoc.semester,
    }).lean();

    return res.status(200).json({
      success: true,
      data: attendance ?? null,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const getAttendanceHistory = async (req, res) => {
  try {
    const { section, subject, page = 1, limit = 10 } = req.query;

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
    } = await ensureCanAccessAttendance(section, subject, req.user);

    if (error) {
      return res.status(status).json({ success: false, message: error });
    }

    const pageNum = Math.max(parseInt(page) || 1, 1);
    const limitNum = Math.min(parseInt(limit) || 10, 50);

    // Only the section's CURRENT semester's sheets — old semesters (before
    // a promotion) stay out of this "recent sheets" view automatically.
    const filter = { section, subject, semester: sectionDoc.semester };

    const totalRecords = await Attendance.countDocuments(filter);

    const history = await Attendance.find(filter)
      .sort("-date -period")
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .select("date period records")
      .lean();

    const summarized = history.map((h) => ({
      _id: h._id,
      date: h.date,
      period: h.period,
      totalStudents: h.records.length,
      presentCount: h.records.filter((r) => r.status === "present").length,
      absentCount: h.records.filter((r) => r.status === "absent").length,
      leaveCount: h.records.filter((r) => r.status === "leave").length,
    }));

    return res.status(200).json({
      success: true,
      data: summarized,
      pagination: {
        totalRecords,
        totalPages: Math.ceil(totalRecords / limitNum),
        currentPage: pageNum,
        hasNext: pageNum < Math.ceil(totalRecords / limitNum),
        hasPrev: pageNum > 1,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

// Student viewing their OWN attendance with complete date+period-wise
// history included, grouped by SEMESTER SNAPSHOT (not the section's live
// semester) — this is what makes each semester's history stay correct
// forever, even after the section is later promoted to a new semester.
// Each lecture period counts as its own entry, so two periods of the same
// subject on the same day correctly contribute two separate counts.
export const getMyAttendanceRecord = async (req, res) => {
  try {
    const studentId = req.user._id;

    const attendanceDocs = await Attendance.find({
      "records.student": studentId,
    })
      .populate("subject", "name code")
      .sort("-date -period")
      .lean();

    const grouped = {};

    attendanceDocs.forEach((doc) => {
      if (!doc.subject) return; // subject was deleted — skip safely

      const myRecord = doc.records.find(
        (r) => r.student.toString() === studentId.toString(),
      );

      if (!myRecord) return;

      // Use the snapshot taken at mark-time — NOT a populated section's
      // current semester, which would be wrong after a promotion.
      const semesterKey = `${doc.course}-${doc.semester}`;
      const subjectKey = doc.subject._id.toString();

      if (!grouped[semesterKey]) {
        grouped[semesterKey] = {
          course: doc.course,
          year: doc.year,
          semester: doc.semester,
          subjects: {},
        };
      }

      if (!grouped[semesterKey].subjects[subjectKey]) {
        grouped[semesterKey].subjects[subjectKey] = {
          subject: doc.subject,
          present: 0,
          absent: 0,
          leave: 0,
          history: [], // date+period-wise record
        };
      }

      grouped[semesterKey].subjects[subjectKey][myRecord.status] += 1;

      grouped[semesterKey].subjects[subjectKey].history.push({
        date: doc.date,
        period: doc.period,
        status: myRecord.status,
      });
    });

    const semesterWise = Object.values(grouped)
      .map((sem) => ({
        course: sem.course,
        year: sem.year,
        semester: sem.semester,
        subjects: Object.values(sem.subjects).map((s) => {
          const countedTotal = s.present + s.absent;
          const percentage =
            countedTotal > 0 ? Math.round((s.present / countedTotal) * 100) : 0;

          return {
            subject: s.subject,
            present: s.present,
            absent: s.absent,
            leave: s.leave,
            totalClasses: s.present + s.absent + s.leave,
            percentage,
            history: s.history,
          };
        }),
      }))
      .sort((a, b) => a.semester - b.semester);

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

// Mentor-only analytics -> updated to mentor + teacher: for a section,
// every active student's attendance percentage broken down subject-wise
// + an overall figure. Subjects are derived from the section's
// TimetableSlot entries (i.e. subjects actually scheduled for this
// section), not every subject in the course — that's what keeps
// irrelevant subjects out of the report.
export const getSectionAttendanceAnalytics = async (req, res) => {
  try {
    const { section } = req.query;

    if (!section) {
      return res.status(400).json({
        success: false,
        message: "Section is required.",
      });
    }

    const sectionDoc = await Section.findOne({
      _id: section,
      isActive: true,
    }).lean();

    if (!sectionDoc) {
      return res.status(404).json({ success: false, message: "Section not found." });
    }

    // Mentor: must own the section. Teacher: must have at least one
    // TimetableSlot for this section (any subject/day) — same
    // "do they teach this section at all" check used by leave requests.
    if (req.user.role === "mentor") {
      if (sectionDoc.mentor.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: "You can only manage your own section.",
        });
      }
    } else if (req.user.role === "teacher") {
      const teachesThisSection = await TimetableSlot.exists({
        section,
        teacher: req.user._id,
      });

      if (!teachesThisSection) {
        return res.status(403).json({
          success: false,
          message: "You don't teach this section.",
        });
      }
    } else {
      return res.status(403).json({
        success: false,
        message: "Only a mentor or teacher can view section attendance analytics.",
      });
    }

    const studentAssignments = await StudentSection.find({
      section,
      isActive: true,
    })
      .populate("student", "name loginId")
      .lean();

    const students = studentAssignments.map((a) => a.student).filter(Boolean);

    if (students.length === 0) {
      return res.status(200).json({
        success: true,
        data: { section: sectionDoc, subjects: [], students: [] },
      });
    }

    // Teacher only sees the subject(s) they actually teach for this
    // section; mentor sees every subject scheduled for it.
    const subjectSlotFilter =
      req.user.role === "teacher"
        ? { section, teacher: req.user._id }
        : { section };

    const subjectIds = await TimetableSlot.distinct("subject", subjectSlotFilter);

    const subjects = await Subject.find({
      _id: { $in: subjectIds },
      isActive: true,
    })
      .select("name code")
      .lean();

    // Scoped to the section's CURRENT semester — same convention as every
    // other attendance read (getAttendanceHistory, getAttendanceByDate),
    // so a promoted section's analytics never mixes in an old semester.
    const attendanceDocs = await Attendance.find({
      section,
      semester: sectionDoc.semester,
      subject: { $in: subjectIds },
    })
      .select("subject records")
      .lean();

    // tally[studentId][subjectId] = { present, absent, leave }
    const tally = new Map();
    students.forEach((s) => {
      tally.set(s._id.toString(), new Map());
    });

    attendanceDocs.forEach((doc) => {
      const subjectKey = doc.subject.toString();

      doc.records.forEach((r) => {
        const studentKey = r.student.toString();
        const studentTally = tally.get(studentKey);
        if (!studentTally) return; // student no longer active in this section

        if (!studentTally.has(subjectKey)) {
          studentTally.set(subjectKey, { present: 0, absent: 0, leave: 0 });
        }

        const counts = studentTally.get(subjectKey);
        if (r.status === "present") counts.present += 1;
        else if (r.status === "absent") counts.absent += 1;
        else if (r.status === "leave") counts.leave += 1;
      });
    });

    // Percentage = present / (present + absent) * 100 — leave is
    // excluded from the denominator, matching getMyAttendanceRecord's
    // convention so mentor and student views never disagree.
    const toPercentage = (present, absent) => {
      const countedTotal = present + absent;
      return countedTotal > 0 ? Math.round((present / countedTotal) * 100) : 0;
    };

    const result = students.map((student) => {
      const studentTally = tally.get(student._id.toString());

      let overallPresent = 0;
      let overallAbsent = 0;
      let overallLeave = 0;

      const subjectWise = subjects.map((subj) => {
        const counts =
          studentTally.get(subj._id.toString()) ?? {
            present: 0,
            absent: 0,
            leave: 0,
          };

        overallPresent += counts.present;
        overallAbsent += counts.absent;
        overallLeave += counts.leave;

        return {
          subject: subj,
          present: counts.present,
          absent: counts.absent,
          leave: counts.leave,
          totalClasses: counts.present + counts.absent + counts.leave,
          percentage: toPercentage(counts.present, counts.absent),
        };
      });

      return {
        student,
        subjectWise,
        overall: {
          present: overallPresent,
          absent: overallAbsent,
          leave: overallLeave,
          totalClasses: overallPresent + overallAbsent + overallLeave,
          percentage: toPercentage(overallPresent, overallAbsent),
        },
      };
    });

    return res.status(200).json({
      success: true,
      data: {
        section: sectionDoc,
        subjects,
        students: result,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};