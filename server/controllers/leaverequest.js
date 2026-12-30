import LeaveRequest from "../models/leaverequest.js";
import Section from "../models/sections.js";
import StudentSection from "../models/studentsection.js";
import TimetableSlot from "../models/timetableslot.js";

const normalizeDate = (rawDate) => {
  const d = new Date(rawDate);
  d.setHours(0, 0, 0, 0);
  return d;
};

const today = () => normalizeDate(new Date());

const getActiveStudentSection = async (studentId) => {
  return StudentSection.findOne({
    student: studentId,
    isActive: true,
  }).lean();
};

// Section-level access check for leave.
// - Mentor: owns the section — reviews/approves requests.
// - Teacher: has at least one TimetableSlot for this section (read-only,
//   sees approved leave so they know who to expect absent).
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
    const teachesThisSection = await TimetableSlot.exists({
      section: sectionId,
      teacher: user._id,
    });

    if (!teachesThisSection) {
      return { error: "You don't teach this section.", status: 403 };
    }

    return { section };
  }

  return { error: "Unauthorized.", status: 403 };
};

export const createLeaveRequest = async (req, res) => {
  try {
    const { fromDate, toDate, reason } = req.body;

    if (!fromDate || !toDate || !reason?.trim()) {
      return res.status(400).json({
        success: false,
        message: "fromDate, toDate and reason are required.",
      });
    }

    const normalizedFrom = normalizeDate(fromDate);
    const normalizedTo = normalizeDate(toDate);

    if (
      Number.isNaN(normalizedFrom.getTime()) ||
      Number.isNaN(normalizedTo.getTime())
    ) {
      return res.status(400).json({ success: false, message: "Invalid date." });
    }

    if (normalizedFrom > normalizedTo) {
      return res.status(400).json({
        success: false,
        message: "fromDate cannot be after toDate.",
      });
    }

    // Leave can never cover today or a past date — it must start strictly
    // in the future. This is what lets an approved leave be safely
    // auto-applied at attendance-mark time without racing "today's" class.
    if (normalizedFrom <= today()) {
      return res.status(400).json({
        success: false,
        message: "Leave can only be requested for a future date.",
      });
    }

    const studentSection = await getActiveStudentSection(req.user._id);

    if (!studentSection) {
      return res.status(400).json({
        success: false,
        message: "You are not assigned to an active section.",
      });
    }

    const overlapping = await LeaveRequest.findOne({
      student: req.user._id,
      status: { $in: ["pending", "approved"] },
      fromDate: { $lte: normalizedTo },
      toDate: { $gte: normalizedFrom },
    }).lean();

    if (overlapping) {
      return res.status(409).json({
        success: false,
        message: "You already have a leave request overlapping these dates.",
      });
    }

    const leaveRequest = await LeaveRequest.create({
      student: req.user._id,
      section: studentSection.section,
      fromDate: normalizedFrom,
      toDate: normalizedTo,
      reason: reason.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Leave request submitted.",
      data: leaveRequest,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error." });
  }
};

export const getMyLeaveRequests = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const filter = { student: req.user._id };

    if (status) {
      if (!["pending", "approved", "rejected"].includes(status)) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid status filter." });
      }
      filter.status = status;
    }

    const pageNum = Math.max(parseInt(page) || 1, 1);
    const limitNum = Math.min(parseInt(limit) || 10, 50);

    const totalRecords = await LeaveRequest.countDocuments(filter);

    const requests = await LeaveRequest.find(filter)
      .sort("-fromDate")
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean();

    return res.status(200).json({
      success: true,
      data: requests,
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
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error." });
  }
};

export const cancelLeaveRequest = async (req, res) => {
  try {
    const { id } = req.params;

    const leaveRequest = await LeaveRequest.findOne({
      _id: id,
      student: req.user._id,
    });

    if (!leaveRequest) {
      return res
        .status(404)
        .json({ success: false, message: "Leave request not found." });
    }

    if (leaveRequest.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only a pending request can be cancelled.",
      });
    }

    await leaveRequest.deleteOne();

    return res
      .status(200)
      .json({ success: true, message: "Leave request cancelled." });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error." });
  }
};

// Dashboard list: mentor lands on requests waiting for their decision;
// teacher lands on already-approved leave (read-only, informational).
export const getSectionLeaveRequests = async (req, res) => {
  try {
    const { section, status } = req.query;

    if (!section) {
      return res.status(400).json({
        success: false,
        message: "Section is required.",
      });
    }

    const { error, status: httpStatus } = await ensureCanAccessSection(
      section,
      req.user,
    );

    if (error) {
      return res.status(httpStatus).json({ success: false, message: error });
    }

    let statusFilter = status;

    if (
      statusFilter &&
      !["pending", "approved", "rejected"].includes(statusFilter)
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid status filter." });
    }

    if (!statusFilter) {
      statusFilter = req.user.role === "mentor" ? "pending" : "approved";
    }

    const requests = await LeaveRequest.find({
      section,
      status: statusFilter,
    })
      .populate("student", "name email loginId")
      .sort("-fromDate")
      .lean();

    return res.status(200).json({ success: true, data: requests });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error." });
  }
};

// Only the mentor who owns the section can approve/reject.
export const reviewLeaveRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reviewNote } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be 'approved' or 'rejected'.",
      });
    }

    if (req.user.role !== "mentor") {
      return res.status(403).json({
        success: false,
        message: "Only a mentor can review leave requests.",
      });
    }

    const leaveRequest = await LeaveRequest.findById(id);

    if (!leaveRequest) {
      return res
        .status(404)
        .json({ success: false, message: "Leave request not found." });
    }

    if (leaveRequest.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This request has already been reviewed.",
      });
    }

    const section = await Section.findOne({
      _id: leaveRequest.section,
      isActive: true,
    }).lean();

    if (!section) {
      return res
        .status(404)
        .json({ success: false, message: "Section not found." });
    }

    if (section.mentor.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only review requests for your own section.",
      });
    }

    leaveRequest.status = status;
    leaveRequest.reviewedBy = req.user._id;
    leaveRequest.reviewedAt = new Date();
    leaveRequest.reviewNote = reviewNote?.trim() || "";

    await leaveRequest.save();

    return res.status(200).json({
      success: true,
      message: `Leave request ${status}.`,
      data: leaveRequest,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error." });
  }
};

// Sidebar badge for MENTOR now — total pending requests across every
// section they own.
export const getMyPendingLeaveCount = async (req, res) => {
  try {
    if (req.user.role !== "mentor") {
      return res.status(403).json({
        success: false,
        message: "Only mentors can access this.",
      });
    }

    const ownedSectionIds = await Section.distinct("_id", {
      mentor: req.user._id,
      isActive: true,
    });

    if (ownedSectionIds.length === 0) {
      return res.status(200).json({ success: true, data: { count: 0 } });
    }

    const count = await LeaveRequest.countDocuments({
      section: { $in: ownedSectionIds },
      status: "pending",
    });

    return res.status(200).json({ success: true, data: { count } });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error." });
  }
};

// Exported for attendance.js — every student on approved leave covering
// this exact date, for this section. Used to auto-force their status to
// "leave" at mark time regardless of what the teacher submits.
export const getApprovedLeaveStudentIds = async (sectionId, normalizedDate) => {
  const leaves = await LeaveRequest.find({
    section: sectionId,
    status: "approved",
    fromDate: { $lte: normalizedDate },
    toDate: { $gte: normalizedDate },
  })
    .select("student")
    .lean();

  return new Set(leaves.map((l) => l.student.toString()));
};


// Per-section pending counts for the mentor's own sections — powers the
// dot indicator in the section dropdown.
export const getMentorPendingLeaveBySection = async (req, res) => {
  try {
    if (req.user.role !== "mentor") {
      return res.status(403).json({
        success: false,
        message: "Only mentors can access this.",
      });
    }

    const ownedSectionIds = await Section.distinct("_id", {
      mentor: req.user._id,
      isActive: true,
    });

    if (ownedSectionIds.length === 0) {
      return res.status(200).json({ success: true, data: {} });
    }

    const counts = await LeaveRequest.aggregate([
      {
        $match: {
          section: { $in: ownedSectionIds },
          status: "pending",
        },
      },
      { $group: { _id: "$section", count: { $sum: 1 } } },
    ]);

    const countsBySection = {};
    counts.forEach((c) => {
      countsBySection[c._id.toString()] = c.count;
    });

    return res.status(200).json({ success: true, data: countsBySection });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error." });
  }
};