import mongoose from "mongoose";

import User from "../models/authusers.js";
import Section from "../models/sections.js";
import StudentSection from "../models/studentsection.js";
import TimetableSlot from "../models/timetableslot.js";
export const assignStudents = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const { section, students } = req.body;

    if (!section || !Array.isArray(students) || students.length === 0) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: "Section and students are required.",
      });
    }

    const uniqueStudents = [...new Set(students)];

    const sectionExists = await Section.findOne({
      _id: section,
      isActive: true,
    }).session(session);

    if (!sectionExists) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: "Section not found.",
      });
    }

    // Mentor can only assign to their own section
    if (
      req.user?.role === "mentor" &&
      sectionExists.mentor.toString() !== req.user._id.toString()
    ) {
      await session.abortTransaction();
      return res.status(403).json({
        success: false,
        message: "You can only assign students to your own sections.",
      });
    }

    const validStudents = await User.find({
      _id: { $in: uniqueStudents },
      role: "student",
      isActive: true,
    })
      .select("_id")
      .session(session);

    if (validStudents.length !== uniqueStudents.length) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: "One or more selected students are invalid.",
      });
    }

    const alreadyAssigned = await StudentSection.find({
      student: { $in: uniqueStudents },
      isActive: true,
    })
      .populate("section", "isActive")
      .select("student section")
      .session(session);

    // Only block assignment if the existing assignment's section is
    // still active. If that section was deactivated, the student is
    // free to be assigned to a new one.
    const activeConflicts = alreadyAssigned.filter((a) => a.section?.isActive);

    if (activeConflicts.length > 0) {
      await session.abortTransaction();
      return res.status(409).json({
        success: false,
        message:
          "One or more students are already assigned to another active section.",
      });
    }

    // const payload = uniqueStudents.map((student) => ({ student, section }));

    // await StudentSection.insertMany(payload, { session });
    // await session.commitTransaction();

    // return res.status(201).json({
    //   success: true,
    //   message: `${payload.length} students assigned successfully.`,
    // });

    const bulkOps = uniqueStudents.map((student) => ({
      updateOne: {
        filter: { student, section },
        update: { $set: { student, section, isActive: true } },
        upsert: true,
      },
    }));

    await StudentSection.bulkWrite(bulkOps, { session });
    await session.commitTransaction();

    return res.status(201).json({
      success: true,
      message: `${uniqueStudents.length} students assigned successfully.`,
    });
  } catch (error) {
    await session.abortTransaction();
    console.error(error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate assignment found.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  } finally {
    session.endSession();
  }
};

// Students not currently assigned to ANY active section — pool for picker
export const getUnassignedStudents = async (req, res) => {
  try {
    let { page = 1, limit = 20, search = "" } = req.query;

    page = Math.max(parseInt(page) || 1, 1);
    limit = Math.min(parseInt(limit) || 20, 100);

    const assignedIds = await StudentSection.find({ isActive: true }).distinct(
      "student",
    );

    const filter = {
      role: "student",
      isActive: true,
      _id: { $nin: assignedIds },
    };

    if (search.trim()) {
      const term = search.trim();
      filter.$or = [
        { name: { $regex: term, $options: "i" } },
        { loginId: { $regex: "^" + term.toLowerCase(), $options: "i" } },
      ];
    }

    const totalStudents = await User.countDocuments(filter);

    const students = await User.find(filter)
      .select("_id name loginId email")
      .sort("name")
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    return res.status(200).json({
      success: true,
      data: students,
      pagination: {
        totalStudents,
        totalPages: Math.ceil(totalStudents / limit),
        currentPage: page,
        limit,
        hasNext: page < Math.ceil(totalStudents / limit),
        hasPrev: page > 1,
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

// Students currently assigned to a given section
// export const getSectionStudents = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const section = await Section.findById(id).lean();

//     if (!section) {
//       return res.status(404).json({
//         success: false,
//         message: "Section not found.",
//       });
//     }

//     if (
//       req.user?.role === "mentor" &&
//       section.mentor.toString() !== req.user._id.toString()
//     ) {
//       return res.status(403).json({
//         success: false,
//         message: "You can only view your own section's students.",
//       });
//     }

//     const assignments = await StudentSection.find({
//       section: id,
//       isActive: true,
//     })
//       .populate("student", "name loginId email")
//       .sort("-createdAt")
//       .lean();

//     return res.status(200).json({
//       success: true,
//       data: assignments,
//     });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };



export const getAssignedStudentIds = async (req, res) => {
  try {
    const assignments = await StudentSection.find({ isActive: true })
      .populate("section", "isActive")
      .select("student section")
      .lean();

    // Only count a student as "assigned" if their section is still active.
    // If the section was deactivated (e.g. semester ended), the student
    // becomes free automatically — no manual unassign needed.
    const assignedIds = assignments
      .filter((a) => a.section?.isActive)
      .map((a) => a.student.toString());

    return res.status(200).json({
      success: true,
      data: assignedIds,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

// Remove a single student from a section (soft-delete the assignment).
// Frees the student up immediately so they can be assigned elsewhere —
// same effect as the section going inactive, but scoped to one student.
export const removeStudentFromSection = async (req, res) => {
  try {
    const { id } = req.params; // StudentSection assignment _id

    const assignment = await StudentSection.findById(id).populate("section");

    if (!assignment || !assignment.isActive) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found.",
      });
    }

    // Mentor can only remove students from their own sections
    if (
      req.user?.role === "mentor" &&
      assignment.section?.mentor?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only remove students from your own sections.",
      });
    }

    assignment.isActive = false;
    await assignment.save();

    return res.status(200).json({
      success: true,
      message: "Student removed from section successfully.",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const getSectionStudents = async (req, res) => {
  try {
    const { id } = req.params;

    const section = await Section.findById(id).lean();

    if (!section) {
      return res.status(404).json({
        success: false,
        message: "Section not found.",
      });
    }

    if (req.user?.role === "mentor") {
      if (section.mentor.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: "You can only view your own section's students.",
        });
      }
    } else if (req.user?.role === "teacher") {
      const teachesHere = await TimetableSlot.findOne({
        teacher: req.user._id,
        section: id,
      }).lean();

      if (!teachesHere) {
        return res.status(403).json({
          success: false,
          message: "You do not teach this section.",
        });
      }
    }

    const assignments = await StudentSection.find({
      section: id,
      isActive: true,
    })
      .populate("student", "name loginId email")
      .sort("-createdAt")
      .lean();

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