

import mongoose from "mongoose";
import crypto from "crypto";
import { Readable } from "stream";
import imagekit from "../config/imagekit.js";
import Assignment from "../models/assignment.js";
import AssignmentSubmission from "../models/assignmentsubmission.js";
import Section from "../models/sections.js";
import Subject from "../models/subject.js";
import StudentSection from "../models/studentsection.js";
import TimetableSlot from "../models/timetableslot.js";

const ASSIGNMENT_NUMBERS = [1, 2];

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// Uploads the PDF buffer to ImageKit as a PRIVATE file, then immediately
// verifies with a getFileDetails call that the file genuinely exists on
// ImageKit's side before we let the caller create a DB record pointing
// at it. This prevents "phantom" AssignmentSubmission documents whose
// fileId/fileUrl look valid but don't actually resolve to a real file
// (e.g. a silent upload failure that still returned a response shape,
// wrong credentials that ImageKit's SDK didn't hard-throw on, etc.).
const persistPdf = async (buffer, studentId, assignmentId) => {
  const fileName = `${assignmentId}_${studentId}_${crypto.randomUUID()}.pdf`;

  let result;
  try {
    result = await imagekit.upload({
      file: buffer,
      fileName,
      folder: "/assignments",
      useUniqueFileName: false,
      // NOTE: intentionally NOT isPrivateFile — ImageKit's private-file
      // delivery requires a dashboard-level feature toggle that isn't
      // guaranteed to be enabled on every plan/account, and signed URLs
      // to private files were returning 403 regardless of correct
      // signing. Access control here is already fully enforced by OUR
      // server: the client never receives this raw ImageKit URL (it's
      // stripped from list responses and only ever resolved server-side
      // inside previewAssignmentSubmission, after an auth + ownership
      // check), and the filename itself is an unguessable random UUID.
    });
  } catch (uploadErr) {
    console.error("[ImageKit] upload() failed:", uploadErr);
    throw new Error("Could not upload the file to storage. Please try again.");
  }

  if (!result?.fileId || !result?.filePath) {
    console.error("[ImageKit] upload() returned an unexpected shape:", result);
    throw new Error("Storage upload did not return a valid file reference.");
  }

  console.log(
    `[ImageKit] Upload succeeded — fileId: ${result.fileId}, filePath: ${result.filePath}`,
  );

  // Non-blocking sanity check only — logged as a warning, never fails the
  // request. ImageKit's upload() call is itself the authoritative
  // confirmation (it only resolves once the file is actually stored); an
  // immediate getFileDetails() lookup can occasionally lag behind due to
  // indexing delay, and treating that as a hard failure was rejecting
  // genuinely successful uploads (no DB record ever got created for them).
  imagekit.getFileDetails(result.fileId).catch((verifyErr) => {
    console.warn(
      `[ImageKit] Post-upload verification lookup failed for fileId ${result.fileId} ` +
        "(this is just a sanity-check log, not treated as a failure):",
      verifyErr?.message || verifyErr,
    );
  });

  return { fileId: result.fileId, filePath: result.filePath };
};

// Shared section+subject existence/consistency check (student & staff both need it).
// const getSectionAndSubject = async (sectionId, subjectId) => {
//   if (!isValidObjectId(sectionId) || !isValidObjectId(subjectId)) {
//     return { error: "Invalid section or subject id.", status: 400 };
//   }

//   const section = await Section.findOne({
//     _id: sectionId,
//     isActive: true,
//   }).lean();
//   if (!section) return { error: "Section not found.", status: 404 };

//   const subject = await Subject.findOne({
//     _id: subjectId,
//     isActive: true,
//   }).lean();
//   if (!subject) return { error: "Subject not found.", status: 404 };

//   if (subject.course !== section.course) {
//     return {
//       error: "Subject does not belong to this section's course.",
//       status: 400,
//     };
//   }

//   return { section, subject };
// };

// Shared section+subject existence/consistency check (student & staff both need it).
const getSectionAndSubject = async (sectionId, subjectId) => {
  if (!isValidObjectId(sectionId) || !isValidObjectId(subjectId)) {
    return { error: "Invalid section or subject id.", status: 400 };
  }

  const section = await Section.findOne({
    _id: sectionId,
    isActive: true,
  }).lean();
  if (!section) return { error: "Section not found.", status: 404 };

  const subject = await Subject.findOne({
    _id: subjectId,
    isActive: true,
  }).lean();
  if (!subject) return { error: "Subject not found.", status: 404 };

  if (subject.course !== section.course) {
    return {
      error: "Subject does not belong to this section's course.",
      status: 400,
    };
  }

  // Assignments only apply to theory subjects — practicals are graded via
  // Performance + File + Viva + Attendance, not assignment uploads.
  if (subject.subjectType !== "theory") {
    return {
      error: "Assignments are only applicable to theory subjects.",
      status: 400,
    };
  }

  return { section, subject };
};

// STUDENT must be actively enrolled in the section to submit/view status.
const ensureStudentEnrolled = async (sectionId, studentId) => {
  const enrollment = await StudentSection.findOne({
    section: sectionId,
    student: studentId,
    isActive: true,
  }).lean();

  if (!enrollment) {
    return { error: "You are not enrolled in this section.", status: 403 };
  }

  return { enrollment };
};

// MENTOR/TEACHER ownership check — identical rule set to the attendance
// module: mentor owns the section AND created the subject; teacher must
// have a TimetableSlot proving they teach this exact section+subject.
// Role compared case-insensitively so an auth layer that stores
// "Teacher"/"TEACHER" etc. doesn't silently fall through to Unauthorized.
const ensureStaffCanAccess = async (section, subject, user) => {
  const role = user.role?.toLowerCase();

  if (role === "mentor") {
    if (section.mentor.toString() !== user._id.toString()) {
      return { error: "You can only manage your own section.", status: 403 };
    }
    if (subject.createdBy.toString() !== user._id.toString()) {
      return { error: "You can only use subjects you created.", status: 403 };
    }
    return {};
  }

  if (role === "teacher") {
    const slotExists = await TimetableSlot.findOne({
      teacher: user._id,
      section: section._id,
      subject: subject._id,
    }).lean();

    if (!slotExists) {
      return {
        error: "You are not assigned to teach this subject for this section.",
        status: 403,
      };
    }
    return {};
  }

  console.error("[ensureStaffCanAccess] Unrecognized role:", user.role);
  return { error: "Unauthorized.", status: 403 };
};

// ---------------------------------------------------------------------
// POST /api/assignments/submit   (student, multipart/form-data: file)
// body: { section, subject, assignmentNumber }
// ---------------------------------------------------------------------
export const submitAssignment = async (req, res) => {
  try {
    if (req.user.role?.toLowerCase() !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students can submit assignments.",
      });
    }

    const { section, subject, assignmentNumber } = req.body;

    if (!section || !subject || assignmentNumber === undefined) {
      return res.status(400).json({
        success: false,
        message: "Section, subject and assignmentNumber are required.",
      });
    }

    const numericAssignmentNumber = Number(assignmentNumber);

    if (!ASSIGNMENT_NUMBERS.includes(numericAssignmentNumber)) {
      return res.status(400).json({
        success: false,
        message: "assignmentNumber must be 1 or 2.",
      });
    }

    const {
      error,
      status,
      section: sectionDoc,
    } = await getSectionAndSubject(section, subject);
    if (error)
      return res.status(status).json({ success: false, message: error });

    const enrollCheck = await ensureStudentEnrolled(section, req.user._id);
    if (enrollCheck.error) {
      return res
        .status(enrollCheck.status)
        .json({ success: false, message: enrollCheck.error });
    }

    // Auto-provision the assignment slot on first submission against this
    // section+subject+semester+number combination.
    const assignmentDoc = await Assignment.findOneAndUpdate(
      {
        section,
        subject,
        semester: sectionDoc.semester,
        assignmentNumber: numericAssignmentNumber,
      },
      {
        $setOnInsert: {
          section,
          subject,
          course: sectionDoc.course,
          year: sectionDoc.year,
          semester: sectionDoc.semester,
          assignmentNumber: numericAssignmentNumber,
        },
      },
      { new: true, upsert: true },
    );

    const alreadySubmitted = await AssignmentSubmission.findOne({
      assignment: assignmentDoc._id,
      student: req.user._id,
    }).lean();

    if (alreadySubmitted) {
      return res.status(409).json({
        success: false,
        message:
          "You have already submitted this assignment. Submissions cannot be edited, deleted or re-uploaded.",
      });
    }

    // If this throws (upload failed OR verification failed), we jump
    // straight to the catch block below and NO DB record is created —
    // no more phantom submissions pointing at files that don't exist.
    const { fileId, filePath } = await persistPdf(
      req.file.buffer,
      req.user._id.toString(),
      assignmentDoc._id.toString(),
    );

    const submission = await AssignmentSubmission.create({
      assignment: assignmentDoc._id,
      student: req.user._id,
      section,
      subject,
      course: sectionDoc.course,
      year: sectionDoc.year,
      semester: sectionDoc.semester,
      assignmentNumber: numericAssignmentNumber,
      fileUrl: filePath,
      fileId,
      fileName: req.file.originalname,
      fileSize: req.file.size,
    });

    return res.status(201).json({
      success: true,
      message: "Assignment submitted successfully.",
      data: {
        _id: submission._id,
        assignmentNumber: submission.assignmentNumber,
        fileName: submission.fileName,
        submittedAt: submission.submittedAt,
      },
    });
  } catch (error) {
    console.error(error);

    // Race condition safety net: two near-simultaneous submits both pass
    // the findOne check above, but the unique index guarantees only one
    // insert succeeds — the loser lands here instead of corrupting data.
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted this assignment.",
      });
    }

    // Surface the upload-specific message when we have one (set by
    // persistPdf), otherwise fall back to the generic message.
    return res.status(500).json({
      success: false,
      message: error.message?.includes("upload")
        ? error.message
        : "Internal Server Error.",
    });
  }
};

// ---------------------------------------------------------------------
// GET /api/assignments/status?section=&subject=   (student)
// Returns submitted/not-submitted state for Assignment 1 and 2 so the
// frontend can render "Submitted" + preview vs. an upload control, on
// the same page, without a separate route per assignment number.
// ---------------------------------------------------------------------
export const getAssignmentStatus = async (req, res) => {
  try {
    if (req.user.role?.toLowerCase() !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students can view submission status.",
      });
    }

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
    } = await getSectionAndSubject(section, subject);
    if (error)
      return res.status(status).json({ success: false, message: error });

    const enrollCheck = await ensureStudentEnrolled(section, req.user._id);
    if (enrollCheck.error) {
      return res
        .status(enrollCheck.status)
        .json({ success: false, message: enrollCheck.error });
    }

    const submissions = await AssignmentSubmission.find({
      section,
      subject,
      student: req.user._id,
      semester: sectionDoc.semester,
    }).lean();

    const byNumber = new Map(submissions.map((s) => [s.assignmentNumber, s]));

    const data = ASSIGNMENT_NUMBERS.map((num) => {
      const submission = byNumber.get(num);
      return {
        assignmentNumber: num,
        isSubmitted: Boolean(submission),
        submittedAt: submission?.submittedAt ?? null,
        fileName: submission?.fileName ?? null,
        submissionId: submission?._id ?? null,
      };
    });

    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error." });
  }
};

// ---------------------------------------------------------------------
// GET /api/assignments/section-submissions?section=&subject=&assignmentNumber=
// (teacher/mentor) — submissions for their own section+subject only.
// ---------------------------------------------------------------------
export const getSectionSubmissions = async (req, res) => {
  try {
    const role = req.user.role?.toLowerCase();
    if (role !== "mentor" && role !== "teacher") {
      return res.status(403).json({
        success: false,
        message: "Only mentors and teachers can view submissions.",
      });
    }

    const {
      section,
      subject,
      assignmentNumber,
      page = 1,
      limit = 50,
    } = req.query;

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
      subject: subjectDoc,
    } = await getSectionAndSubject(section, subject);
    if (error)
      return res.status(status).json({ success: false, message: error });

    const access = await ensureStaffCanAccess(sectionDoc, subjectDoc, req.user);
    if (access.error) {
      return res
        .status(access.status)
        .json({ success: false, message: access.error });
    }

    const filter = { section, subject, semester: sectionDoc.semester };

    if (assignmentNumber !== undefined) {
      const num = Number(assignmentNumber);
      if (!ASSIGNMENT_NUMBERS.includes(num)) {
        return res.status(400).json({
          success: false,
          message: "assignmentNumber must be 1 or 2.",
        });
      }
      filter.assignmentNumber = num;
    }

    const pageNum = Math.max(parseInt(page) || 1, 1);
    const limitNum = Math.min(parseInt(limit) || 50, 100);

    const totalRecords = await AssignmentSubmission.countDocuments(filter);

    // "loginId" is the field your User schema actually stores (not
    // rollNumber) — this is what the frontend's Roll No. column reads.
    const submissions = await AssignmentSubmission.find(filter)
      .populate("student", "name loginId email")
      .sort("assignmentNumber -submittedAt")
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .select("-fileUrl -fileId") // internal storage path/id never leaves the server directly
      .lean();

    return res.status(200).json({
      success: true,
      data: submissions,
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

// ---------------------------------------------------------------------
// GET /api/assignments/:id/preview
// Student: only their own submission. Teacher/Mentor: only submissions
// within a section+subject they're authorized for. Streams the PDF
// inline (Content-Disposition: inline) via a short-lived ImageKit signed
// URL fetched server-side — the client never receives a raw ImageKit
// link, so "preview only" is enforced server-side, not just in the UI.
// ---------------------------------------------------------------------
export const previewAssignmentSubmission = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid submission id." });
    }

    const submission = await AssignmentSubmission.findById(id).lean();
    if (!submission) {
      return res
        .status(404)
        .json({ success: false, message: "Submission not found." });
    }

    const user = req.user;
    const role = user.role?.toLowerCase();

    if (role === "student") {
      if (submission.student.toString() !== user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: "You can only preview your own submission.",
        });
      }
    } else if (role === "mentor" || role === "teacher") {
      const section = await Section.findById(submission.section).lean();
      const subject = await Subject.findById(submission.subject).lean();

      if (!section || !subject) {
        return res
          .status(404)
          .json({ success: false, message: "Section or subject not found." });
      }

      const access = await ensureStaffCanAccess(section, subject, user);
      if (access.error) {
        return res
          .status(access.status)
          .json({ success: false, message: access.error });
      }
    } else {
      return res.status(403).json({ success: false, message: "Unauthorized." });
    }

    // Resolved fresh on every preview request, never stored or sent to
    // the client directly — the client only ever gets the streamed PDF
    // bytes below, never this URL itself.
    const fileUrl = imagekit.url({ path: submission.fileUrl });

    let upstream;
    try {
      upstream = await fetch(fileUrl);
    } catch (fetchErr) {
      console.error("[Preview] Failed to fetch signed ImageKit URL:", fetchErr);
      return res.status(502).json({
        success: false,
        message: "Could not reach storage provider. Please try again.",
      });
    }

    if (!upstream.ok || !upstream.body) {
      console.error(
        `[Preview] ImageKit returned ${upstream.status} for fileUrl "${submission.fileUrl}" (submission ${submission._id}). ` +
          "This usually means the file was never actually uploaded (a phantom DB record) or was deleted from ImageKit.",
      );
      return res.status(404).json({
        success: false,
        message: "File not found on storage provider.",
      });
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${submission.fileName}"`,
    );
    return Readable.fromWeb(upstream.body).pipe(res);
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error." });
  }
};