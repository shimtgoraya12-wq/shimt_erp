import Content from "../models/content.js";
import Section from "../models/sections.js";
import TimetableSlot from "../models/timetableslot.js";
import StudentSection from "../models/studentsection.js";
import imagekit from "../config/imagekit.js";

const EXTENSION_MAP = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "docx",
  "application/vnd.ms-powerpoint": "ppt",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation":
    "pptx",
};

export const uploadContent = async (req, res) => {
  try {
    const { section, subject, description } = req.body;

    if (!section || !subject || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Section, subject and description are required.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "A file is required.",
      });
    }

    const sectionDoc = await Section.findOne({
      _id: section,
      isActive: true,
    }).lean();

    if (!sectionDoc) {
      return res.status(404).json({
        success: false,
        message: "Section not found.",
      });
    }

    // Teacher must actually be assigned this exact section+subject in the timetable
    const slotExists = await TimetableSlot.findOne({
      teacher: req.user._id,
      section,
      subject,
    }).lean();

    if (!slotExists) {
      return res.status(403).json({
        success: false,
        message: "You are not assigned to teach this subject for this section.",
      });
    }

    const fileType = EXTENSION_MAP[req.file.mimetype];

    const uploadResult = await imagekit.upload({
      file: req.file.buffer,
      fileName: req.file.originalname,
      folder: `/college-content/${section}`,
      useUniqueFileName: true,
    });

    const content = await Content.create({
      section,
      subject,
      teacher: req.user._id,
      description: description.trim(),
      fileName: req.file.originalname,
      fileUrl: uploadResult.url,
      fileType,
      imagekitFileId: uploadResult.fileId,
    });

    return res.status(201).json({
      success: true,
      message: "Content uploaded successfully.",
      data: content,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error.",
    });
  }
};

export const getSectionContent = async (req, res) => {
  try {
    const { id } = req.params;

    const section = await Section.findOne({ _id: id, isActive: true }).lean();

    if (!section) {
      return res.status(404).json({
        success: false,
        message: "Section not found or inactive.",
      });
    }

    const slotExists = await TimetableSlot.findOne({
      teacher: req.user._id,
      section: id,
    }).lean();

    if (!slotExists) {
      return res.status(403).json({
        success: false,
        message: "You do not teach this section.",
      });
    }

    const content = await Content.find({ section: id })
      .populate("subject", "name code")
      .sort("-createdAt")
      .lean();

    return res.status(200).json({
      success: true,
      data: content,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const deleteContent = async (req, res) => {
  try {
    const { id } = req.params;

    const content = await Content.findOne({ _id: id, teacher: req.user._id });

    if (!content) {
      return res.status(404).json({
        success: false,
        message: "Content not found or you do not own it.",
      });
    }

    await imagekit.deleteFile(content.imagekitFileId);
    await Content.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Content deleted successfully.",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

// Student: content for the section they're assigned to
export const getMySectionContent = async (req, res) => {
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

    const content = await Content.find({ section: assignment.section })
      .populate("subject", "name code")
      .populate("teacher", "name")
      .sort("-createdAt")
      .lean();

    return res.status(200).json({
      success: true,
      data: content,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};
