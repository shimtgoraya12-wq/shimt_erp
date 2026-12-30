import SemesterResult from "../models/semesterresult.js";
import Section from "../models/sections.js";
import StudentSection from "../models/studentsection.js";
import TimetableSlot from "../models/timetableslot.js";

const ensureCanAccessSection = async (sectionId, user) => {
  const section = await Section.findOne({
    _id: sectionId,
    isActive: true,
  }).lean();

  if (!section) {
    return { error: "Section not found.", status: 404 };
  }

  if (user.role === "mentor") {
    if (section.mentor.toString() !== user._id.toString()) {
      return { error: "You can only manage your own section.", status: 403 };
    }
    return { section };
  }

  if (user.role === "teacher") {
    // SGPA isn't subject-specific — any timetable slot in this section
    // for this teacher is enough to prove involvement.
    const slotExists = await TimetableSlot.findOne({
      teacher: user._id,
      section: sectionId,
    }).lean();

    if (!slotExists) {
      return { error: "You do not teach this section.", status: 403 };
    }
    return { section };
  }

  return { error: "Unauthorized.", status: 403 };
};

export const upsertSgpa = async (req, res) => {
  try {
    const { section, records } = req.body;

    if (!section || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Section and records are required.",
      });
    }

    const {
      error,
      status,
      section: sectionDoc,
    } = await ensureCanAccessSection(section, req.user);

    if (error) {
      return res.status(status).json({ success: false, message: error });
    }

    const validRecords = records.every(
      (r) =>
        r?.student &&
        typeof r.sgpa === "number" &&
        !Number.isNaN(r.sgpa) &&
        r.sgpa >= 0 &&
        r.sgpa <= 10,
    );

    if (!validRecords) {
      return res.status(400).json({
        success: false,
        message: "Each record needs a valid student and SGPA between 0 and 10.",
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

    const operations = records.map((r) => ({
      updateOne: {
        filter: { student: r.student, semester: sectionDoc.semester },
        update: {
          $set: {
            student: r.student,
            section,
            course: sectionDoc.course,
            semester: sectionDoc.semester,
            sgpa: r.sgpa,
            enteredBy: req.user._id,
          },
        },
        upsert: true,
      },
    }));

    await SemesterResult.bulkWrite(operations);

    return res.status(200).json({
      success: true,
      message: `SGPA saved for ${records.length} student(s).`,
    });
  } catch (error) {
    console.error(error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate SGPA entry detected.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const getSectionSgpa = async (req, res) => {
  try {
    const { section } = req.query;

    if (!section) {
      return res.status(400).json({
        success: false,
        message: "Section is required.",
      });
    }

    const { error, status } = await ensureCanAccessSection(section, req.user);

    if (error) {
      return res.status(status).json({ success: false, message: error });
    }

    const sectionDoc = await Section.findById(section).lean();

    const results = await SemesterResult.find({
      section,
      semester: sectionDoc.semester,
    }).lean();

    return res.status(200).json({
      success: true,
      data: results,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

// Student: their own SGPA per semester + overall CGPA (simple mean of all
// saved SGPA values — no separate field is stored for CGPA).
export const getMySgpaRecord = async (req, res) => {
  try {
    const results = await SemesterResult.find({ student: req.user._id })
      .sort("semester")
      .lean();

    const cgpa =
      results.length > 0
        ? Number(
            (
              results.reduce((sum, r) => sum + r.sgpa, 0) / results.length
            ).toFixed(2),
          )
        : null;

    return res.status(200).json({
      success: true,
      data: {
        semesters: results.map((r) => ({
          semester: r.semester,
          course: r.course,
          sgpa: r.sgpa,
        })),
        cgpa,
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
