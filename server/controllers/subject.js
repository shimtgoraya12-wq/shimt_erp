// import Subject from "../models/subject.js";
// import Section from "../models/sections.js";
// export const createSubject = async (req, res) => {
//   try {
//     let { name, code, course } = req.body;

//     name = name?.trim();
//     code = code?.trim().toUpperCase();
//     course = course?.trim().toUpperCase();

//     if (!name || !code || !course) {
//       return res.status(400).json({
//         success: false,
//         message: "All fields are required.",
//       });
//     }

//     const exists = await Subject.findOne({ code }).lean();

//     if (exists) {
//       return res.status(409).json({
//         success: false,
//         message: "Subject code already exists.",
//       });
//     }

//     const subject = await Subject.create({
//       name,
//       code,
//       course,
//       createdBy: req.user._id,
//     });

//     return res.status(201).json({
//       success: true,
//       message: "Subject created successfully.",
//       data: subject,
//     });
//   } catch (error) {
//     console.error(error);

//     if (error.code === 11000) {
//       return res.status(409).json({
//         success: false,
//         message: "Subject code already exists.",
//       });
//     }

//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };

// export const getSubjects = async (req, res) => {
//   try {
//     const { course, status } = req.query;
//     const filter = {};

//     if (status === "true") {
//       filter.isActive = true;
//     } else if (status === "false") {
//       filter.isActive = false;
//     }

//     if (course && course !== "all") {
//       filter.course = course.toUpperCase();
//     }

//     // Mentor sees ONLY the subjects they personally created — never
//     // another mentor's subjects, even for the same course.
//     if (req.user?.role === "mentor") {
//       filter.createdBy = req.user._id;
//     }

//     const subjects = await Subject.find(filter).sort("name").lean();

//     return res.status(200).json({
//       success: true,
//       data: subjects,
//     });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };

// export const updateSubjectStatus = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { isActive } = req.body;

//     if (typeof isActive !== "boolean") {
//       return res.status(400).json({
//         success: false,
//         message: "isActive must be true or false.",
//       });
//     }

//     const subject = await Subject.findByIdAndUpdate(
//       id,
//       { isActive },
//       { new: true, runValidators: true },
//     );

//     if (!subject) {
//       return res.status(404).json({
//         success: false,
//         message: "Subject not found.",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message: `Subject ${isActive ? "activated" : "deactivated"} successfully.`,
//       data: subject,
//     });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };

import Subject from "../models/subject.js";
import Section from "../models/sections.js";

const SUBJECT_TYPES = ["theory", "practical"];

export const createSubject = async (req, res) => {
  try {
    let { name, code, course, subjectType } = req.body;

    name = name?.trim();
    code = code?.trim().toUpperCase();
    course = course?.trim().toUpperCase();
    subjectType = subjectType?.trim().toLowerCase() || "theory";

    if (!name || !code || !course) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    if (!SUBJECT_TYPES.includes(subjectType)) {
      return res.status(400).json({
        success: false,
        message: "subjectType must be 'theory' or 'practical'.",
      });
    }

    const exists = await Subject.findOne({ code }).lean();

    if (exists) {
      return res.status(409).json({
        success: false,
        message: "Subject code already exists.",
      });
    }

    const subject = await Subject.create({
      name,
      code,
      course,
      subjectType,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Subject created successfully.",
      data: subject,
    });
  } catch (error) {
    console.error(error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Subject code already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const getSubjects = async (req, res) => {
  try {
    const { course, status, subjectType } = req.query;
    const filter = {};

    if (status === "true") {
      filter.isActive = true;
    } else if (status === "false") {
      filter.isActive = false;
    }

    if (course && course !== "all") {
      filter.course = course.toUpperCase();
    }

    if (subjectType && SUBJECT_TYPES.includes(subjectType)) {
      filter.subjectType = subjectType;
    }

    // Mentor sees ONLY the subjects they personally created — never
    // another mentor's subjects, even for the same course.
    if (req.user?.role === "mentor") {
      filter.createdBy = req.user._id;
    }

    const subjects = await Subject.find(filter).sort("name").lean();

    return res.status(200).json({
      success: true,
      data: subjects,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const updateSubjectStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false.",
      });
    }

    const subject = await Subject.findByIdAndUpdate(
      id,
      { isActive },
      { new: true, runValidators: true },
    );

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Subject ${isActive ? "activated" : "deactivated"} successfully.`,
      data: subject,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};