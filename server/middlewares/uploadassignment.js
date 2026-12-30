import multer from "multer";
import path from "path";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

// Memory storage: the buffer is handed to the controller, which persists
// it (see assignment.controller.js -> persistPdf). Keeping storage logic
// out of the middleware makes it easy to swap local disk for S3/Cloudinary
// later without touching this file.
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const isPdfMime = file.mimetype === "application/pdf";
  const isPdfExt = path.extname(file.originalname).toLowerCase() === ".pdf";

  if (!isPdfMime || !isPdfExt) {
    return cb(new Error("Only PDF files are allowed."), false);
  }

  cb(null, true);
};

const uploadAssignmentFile = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  fileFilter,
}).single("file"); // frontend must send multipart/form-data with field name "file"

// Wraps multer so every failure (wrong type, too large, missing file)
// comes back as the same JSON error shape as the rest of the API instead
// of an unhandled exception / default Express error page.
export const handleAssignmentUpload = (req, res, next) => {
  uploadAssignmentFile(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          success: false,
          message: "File size must not exceed 5 MB.",
        });
      }

      return res.status(400).json({
        success: false,
        message: err.message || "File upload failed.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "A PDF file is required.",
      });
    }

    next();
  });
};
