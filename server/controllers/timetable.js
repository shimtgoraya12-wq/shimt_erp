import TimetableSlot, { DAYS } from "../models/timetableslot.js";
import Section from "../models/sections.js";
import Subject from "../models/subject.js";
import User from "../models/authusers.js";
import StudentSection from "../models/studentsection.js";

const ensureOwnSection = async (sectionId, mentorId) => {
  const section = await Section.findOne({
    _id: sectionId,
    isActive: true,
  }).lean();

  if (!section) {
    return { error: "Section not found.", status: 404 };
  }

  if (section.mentor.toString() !== mentorId.toString()) {
    return {
      error: "You can only manage your own section's timetable.",
      status: 403,
    };
  }

  return { section };
};

export const upsertSlot = async (req, res) => {
  try {
    const { section, day, period, subject, teacher, location } = req.body;

    if (!section || !day || !period || !subject || !teacher) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    if (!DAYS.includes(day)) {
      return res.status(400).json({
        success: false,
        message: "Invalid day.",
      });
    }

    const trimmedLocation = location?.trim();

    if (trimmedLocation && trimmedLocation.length > 50) {
      return res.status(400).json({
        success: false,
        message: "Location must be under 50 characters.",
      });
    }

    const { error, status } = await ensureOwnSection(section, req.user._id);
    if (error)
      return res.status(status).json({ success: false, message: error });

    const subjectExists = await Subject.findOne({
      _id: subject,
      isActive: true,
    }).lean();

    if (!subjectExists) {
      return res.status(404).json({
        success: false,
        message: "Subject not found.",
      });
    }

    const teacherExists = await User.findOne({
      _id: teacher,
      role: "teacher",
      isActive: true,
    }).lean();

    if (!teacherExists) {
      return res.status(404).json({
        success: false,
        message: "Teacher not found.",
      });
    }

    const slot = await TimetableSlot.findOneAndUpdate(
      { section, day, period },
      {
        section,
        day,
        period,
        subject,
        teacher,
        location: trimmedLocation || undefined,
      },
      { new: true, upsert: true, runValidators: true },
    )
      .populate("subject", "name code")
      .populate("teacher", "name loginId");

    return res.status(200).json({
      success: true,
      message: "Lecture saved successfully.",
      data: slot,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const getSectionTimetable = async (req, res) => {
  try {
    const { id } = req.params;

    const { error, status } = await ensureOwnSection(id, req.user._id);
    if (error)
      return res.status(status).json({ success: false, message: error });

    const slots = await TimetableSlot.find({ section: id })
      .populate("subject", "name code")
      .populate("teacher", "name loginId")
      .lean();

    return res.status(200).json({
      success: true,
      data: slots,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const deleteSlot = async (req, res) => {
  try {
    const { id } = req.params;

    const slot = await TimetableSlot.findById(id);

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: "Lecture not found.",
      });
    }

    const { error, status } = await ensureOwnSection(
      slot.section,
      req.user._id,
    );
    if (error)
      return res.status(status).json({ success: false, message: error });

    await TimetableSlot.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Lecture removed successfully.",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const getTeacherTimetable = async (req, res) => {
  try {
    const slots = await TimetableSlot.find({ teacher: req.user._id })
      .populate("subject", "name code")
      .populate("section", "sectionName course year semester")
      .lean();

    return res.status(200).json({
      success: true,
      data: slots,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const getTeacherAssignments = async (req, res) => {
  try {
    // const slots = await TimetableSlot.find({ teacher: req.user._id })
    //   .populate("subject", "name code course")
    //   .populate("section", "sectionName course year semester isActive")
    //   .lean();
    const slots = await TimetableSlot.find({ teacher: req.user._id })
      .populate("subject", "name code course subjectType")
      .populate("section", "sectionName course year semester isActive")
      .lean();

    const seen = new Set();
    const assignments = [];

    slots.forEach((slot) => {
      // Skip lectures whose section has since been deactivated
      if (!slot.section?.isActive) return;

      const key = `${slot.section._id}-${slot.subject._id}`;
      if (!seen.has(key)) {
        seen.add(key);
        assignments.push({
          section: slot.section,
          subject: slot.subject,
        });
      }
    });

    return res.status(200).json({
      success: true,
      data: assignments,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};



// Student: full timetable of the section they're currently assigned to.
// Identity comes from the token via StudentSection — no sectionId is
// ever accepted from the client, so a student can never view another
// section's timetable by guessing an id.
// Student: full timetable of the section they're currently assigned to.
// Identity comes from the token via StudentSection — no sectionId is
// ever accepted from the client, so a student can never view another
// section's timetable by guessing an id.
export const getMySectionTimetable = async (req, res) => {
  try {
    const assignment = await StudentSection.findOne({
      student: req.user._id,
      isActive: true,
    }).lean();

    if (!assignment) {
      return res.status(200).json({
        success: true,
        data: [],
      });
    }

    const slots = await TimetableSlot.find({ section: assignment.section })
      .populate("subject", "name code subjectType")
      .populate("teacher", "name loginId")
      .lean();

    return res.status(200).json({
      success: true,
      data: slots,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};