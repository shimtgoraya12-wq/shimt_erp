// import Section from "../models/sections.js";
// import User from "../models/authusers.js";
// import TimetableSlot from "../models/timetableslot.js";
// const COURSE_TOTAL_SEMESTERS = {
//   BCA: 6,
//   "BCA DIPLOMA 6 MONTH": 1,
//   "BCA DIPLOMA 1 YEAR": 2,
//   "B.COM (H)": 6,
//   BBA: 6,
//   "B.SC (FD)": 6,
//   BHMCT: 8,
// };

// const ALLOWED_SORT = [
//   "course",
//   "-course",
//   "semester",
//   "-semester",
//   "sectionName",
//   "-sectionName",
//   "createdAt",
//   "-createdAt",
// ];

// export const createSection = async (req, res) => {
//   try {
//     let { sectionName, course, year, semester, mentor } = req.body;

//     sectionName = sectionName?.trim().toUpperCase();
//     course = course?.trim().toUpperCase();

//     if (!sectionName || !course || !year || !semester || !mentor) {
//       return res.status(400).json({
//         success: false,
//         message: "All fields are required.",
//       });
//     }

//     const mentorExists = await User.findOne({
//       _id: mentor,
//       role: "mentor",
//       isActive: true,
//     }).lean();

//     if (!mentorExists) {
//       return res.status(404).json({
//         success: false,
//         message: "Mentor not found.",
//       });
//     }

//     const exists = await Section.findOne({
//       course,
//       year,
//       semester,
//       sectionName,
//     }).lean();

//     if (exists) {
//       return res.status(409).json({
//         success: false,
//         message: "Section already exists.",
//       });
//     }

//     const section = await Section.create({
//       sectionName,
//       course,
//       year,
//       semester,
//       mentor,
//     });

//     return res.status(201).json({
//       success: true,
//       message: "Section created successfully.",
//       data: section,
//     });
//   } catch (error) {
//     console.error(error);

//     if (error.code === 11000) {
//       return res.status(409).json({
//         success: false,
//         message: "Section already exists.",
//       });
//     }

//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };

// export const getSections = async (req, res) => {
//   try {
//     let {
//       page = 1,
//       limit = 10,
//       search = "",
//       course,
//       semester,
//       status,
//       sort = "course",
//     } = req.query;

//     page = Math.max(parseInt(page) || 1, 1);
//     limit = Math.min(parseInt(limit) || 10, 100);

//     if (!ALLOWED_SORT.includes(sort)) {
//       sort = "course";
//     }

//     const filter = {};

//     if (search.trim()) {
//       filter.sectionName = {
//         $regex: "^" + search.trim().toUpperCase(),
//         $options: "i",
//       };
//     }

//     if (course && course !== "all") {
//       filter.course = course.toUpperCase();
//     }

//     if (semester) {
//       filter.semester = Number(semester);
//     }

//     if (status === "true") {
//       filter.isActive = true;
//     } else if (status === "false") {
//       filter.isActive = false;
//     }

//     const totalSections = await Section.countDocuments(filter);

//     const sections = await Section.find(filter)
//       .populate("mentor", "name loginId")
//       .sort(sort)
//       .skip((page - 1) * limit)
//       .limit(limit)
//       .lean();

//     return res.status(200).json({
//       success: true,
//       data: sections,
//       pagination: {
//         totalSections,
//         totalPages: Math.ceil(totalSections / limit),
//         currentPage: page,
//         limit,
//         hasNext: page < Math.ceil(totalSections / limit),
//         hasPrev: page > 1,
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

// export const updateSectionStatus = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { isActive } = req.body;

//     if (typeof isActive !== "boolean") {
//       return res.status(400).json({
//         success: false,
//         message: "isActive must be true or false.",
//       });
//     }

//     const section = await Section.findByIdAndUpdate(
//       id,
//       { isActive },
//       {
//         new: true,
//         runValidators: true,
//       },
//     ).populate("mentor", "name loginId");

//     if (!section) {
//       return res.status(404).json({
//         success: false,
//         message: "Section not found.",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message: `Section ${
//         isActive ? "activated" : "deactivated"
//       } successfully.`,
//       data: section,
//     });
//   } catch (error) {
//     console.error(error);

//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };

// // Mentor's own active sections only — no cross-mentor data leak.
// export const getMentorSections = async (req, res) => {
//   try {
//     const mentorId = req.user._id;
//     let { course } = req.query;

//     const filter = { mentor: mentorId, isActive: true };

//     if (course && course !== "all") {
//       filter.course = course.toUpperCase();
//     }

//     const sections = await Section.find(filter).sort("course").lean();

//     return res.status(200).json({
//       success: true,
//       data: sections,
//     });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };

// export const promoteSemester = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { year, semester } = req.body;

//     if (!year || !semester) {
//       return res.status(400).json({
//         success: false,
//         message: "Year and semester are required.",
//       });
//     }

//     const section = await Section.findOne({ _id: id, isActive: true });

//     if (!section) {
//       return res.status(404).json({
//         success: false,
//         message: "Section not found.",
//       });
//     }

//     if (section.mentor.toString() !== req.user._id.toString()) {
//       return res.status(403).json({
//         success: false,
//         message: "You can only promote your own section.",
//       });
//     }

//     const totalSemesters = COURSE_TOTAL_SEMESTERS[section.course];

//     if (!totalSemesters || semester < 1 || semester > totalSemesters) {
//       return res.status(400).json({
//         success: false,
//         message: `Semester must be between 1 and ${totalSemesters ?? "?"} for ${section.course}.`,
//       });
//     }

//     section.year = year;
//     section.semester = semester;
//     await section.save();

//     // Clear the old semester's lectures — teachers/subjects for the new
//     // semester will be re-assigned fresh via the Timetable screen.
//     const cleared = await TimetableSlot.deleteMany({ section: id });

//     return res.status(200).json({
//       success: true,
//       message: `Section promoted to Year ${year}, Semester ${semester}. Cleared ${cleared.deletedCount} old lecture slot(s).`,
//       data: section,
//     });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };

import Section from "../models/sections.js";
import User from "../models/authusers.js";
import TimetableSlot from "../models/timetableslot.js";
const COURSE_TOTAL_SEMESTERS = {
  BCA: 6,
  "BCA DIPLOMA 6 MONTH": 1,
  "BCA DIPLOMA 1 YEAR": 2,
  "B.COM (H)": 6,
  BBA: 6,
  "B.SC (FD)": 6,
  BHMCT: 8,
};

const ALLOWED_SORT = [
  "course",
  "-course",
  "semester",
  "-semester",
  "sectionName",
  "-sectionName",
  "createdAt",
  "-createdAt",
];

export const createSection = async (req, res) => {
  try {
    let { sectionName, course, year, semester, mentor } = req.body;

    sectionName = sectionName?.trim().toUpperCase();
    course = course?.trim().toUpperCase();

    if (!sectionName || !course || !year || !semester || !mentor) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    const mentorExists = await User.findOne({
      _id: mentor,
      role: "mentor",
      isActive: true,
    }).lean();

    if (!mentorExists) {
      return res.status(404).json({
        success: false,
        message: "Mentor not found.",
      });
    }

    const exists = await Section.findOne({
      course,
      year,
      semester,
      sectionName,
    }).lean();

    if (exists) {
      return res.status(409).json({
        success: false,
        message: "Section already exists.",
      });
    }

    const section = await Section.create({
      sectionName,
      course,
      year,
      semester,
      mentor,
    });

    return res.status(201).json({
      success: true,
      message: "Section created successfully.",
      data: section,
    });
  } catch (error) {
    console.error(error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Section already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const getSections = async (req, res) => {
  try {
    let {
      page = 1,
      limit = 10,
      search = "",
      course,
      semester,
      status,
      sort = "course",
    } = req.query;

    page = Math.max(parseInt(page) || 1, 1);
    limit = Math.min(parseInt(limit) || 10, 100);

    if (!ALLOWED_SORT.includes(sort)) {
      sort = "course";
    }

    const filter = {};

    if (search.trim()) {
      filter.sectionName = {
        $regex: "^" + search.trim().toUpperCase(),
        $options: "i",
      };
    }

    if (course && course !== "all") {
      filter.course = course.toUpperCase();
    }

    if (semester) {
      filter.semester = Number(semester);
    }

    if (status === "true") {
      filter.isActive = true;
    } else if (status === "false") {
      filter.isActive = false;
    }

    const totalSections = await Section.countDocuments(filter);

    const sections = await Section.find(filter)
      .populate("mentor", "name loginId")
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    return res.status(200).json({
      success: true,
      data: sections,
      pagination: {
        totalSections,
        totalPages: Math.ceil(totalSections / limit),
        currentPage: page,
        limit,
        hasNext: page < Math.ceil(totalSections / limit),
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

export const updateSectionStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false.",
      });
    }

    const section = await Section.findByIdAndUpdate(
      id,
      { isActive },
      {
        new: true,
        runValidators: true,
      },
    ).populate("mentor", "name loginId");

    if (!section) {
      return res.status(404).json({
        success: false,
        message: "Section not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Section ${
        isActive ? "activated" : "deactivated"
      } successfully.`,
      data: section,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

// Mentor's own active sections only — no cross-mentor data leak.
export const getMentorSections = async (req, res) => {
  try {
    const mentorId = req.user._id;
    let { course } = req.query;

    const filter = { mentor: mentorId, isActive: true };

    if (course && course !== "all") {
      filter.course = course.toUpperCase();
    }

    const sections = await Section.find(filter).sort("course").lean();

    return res.status(200).json({
      success: true,
      data: sections,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const promoteSemester = async (req, res) => {
  try {
    const { id } = req.params;
    const { year, semester } = req.body;

    if (!year || !semester) {
      return res.status(400).json({
        success: false,
        message: "Year and semester are required.",
      });
    }

    const section = await Section.findOne({ _id: id, isActive: true });

    if (!section) {
      return res.status(404).json({
        success: false,
        message: "Section not found.",
      });
    }

    if (section.mentor.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only promote your own section.",
      });
    }

    const totalSemesters = COURSE_TOTAL_SEMESTERS[section.course];

    if (!totalSemesters || semester < 1 || semester > totalSemesters) {
      return res.status(400).json({
        success: false,
        message: `Semester must be between 1 and ${totalSemesters ?? "?"} for ${section.course}.`,
      });
    }

    // Must actually be a promotion — never allow same or backward
    // year/semester, since that would wipe the timetable for nothing.
    const isForwardMove =
      year > section.year ||
      (year === section.year && semester > section.semester);

    if (!isForwardMove) {
      return res.status(400).json({
        success: false,
        message: `Section is already at Year ${section.year}, Semester ${section.semester}. Choose a later year/semester to promote.`,
      });
    }

    // Already at the final semester for this course — nothing further to promote to.
    if (section.semester >= totalSemesters && year <= section.year) {
      return res.status(400).json({
        success: false,
        message: `${section.course} has only ${totalSemesters} semester(s). This section is already at the final semester.`,
      });
    }

    section.year = year;
    section.semester = semester;
    await section.save();

    // Clear the old semester's lectures — teachers/subjects for the new
    // semester will be re-assigned fresh via the Timetable screen.
    const cleared = await TimetableSlot.deleteMany({ section: id });

    return res.status(200).json({
      success: true,
      message: `Section promoted to Year ${year}, Semester ${semester}. Cleared ${cleared.deletedCount} old lecture slot(s).`,
      data: section,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};