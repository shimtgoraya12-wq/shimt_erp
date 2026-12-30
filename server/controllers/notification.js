import Notification from "../models/notification.js";
import imagekit from "../config/imagekit.js";

const EXTENSION_MAP = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "docx",
};
export const createNotification = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title is required.",
      });
    }

    const files = req.files ?? [];

    // Upload all files in PARALLEL instead of one-by-one — this is what
    // cuts total request time significantly when multiple documents are
    // posted at once, avoiding frontend timeouts on large batches.
    const attachments = await Promise.all(
      files.map(async (file) => {
        const uploadResult = await imagekit.upload({
          file: file.buffer,
          fileName: file.originalname,
          folder: "/notifications",
          useUniqueFileName: true,
        });

        return {
          fileName: file.originalname,
          fileUrl: uploadResult.url,
          fileType: EXTENSION_MAP[file.mimetype],
          imagekitFileId: uploadResult.fileId,
        };
      }),
    );

    const notification = await Notification.create({
      title: title.trim(),
      description: description?.trim(),
      attachments,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Notification posted successfully.",
      data: notification,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error.",
    });
  }
};

export const getNotifications = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (status === "true") {
      filter.isActive = true;
    } else if (status === "false") {
      filter.isActive = false;
    }

    const notifications = await Notification.find(filter)
      .sort("-createdAt")
      .lean();

    return res.status(200).json({
      success: true,
      data: notifications,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const updateNotificationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false.",
      });
    }

    const notification = await Notification.findByIdAndUpdate(
      id,
      { isActive },
      { new: true, runValidators: true },
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Notification ${isActive ? "shown" : "hidden"} successfully.`,
      data: notification,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await Notification.findById(id);

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found.",
      });
    }

    for (const attachment of notification.attachments) {
      try {
        await imagekit.deleteFile(attachment.imagekitFileId);
      } catch (cleanupError) {
        console.error("Failed to delete attachment:", cleanupError);
      }
    }

    await Notification.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Notification deleted successfully.",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

// Any logged-in student/staff — only active notifications, most recent first
export const getActiveNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ isActive: true })
      .select("title description attachments createdAt")
      .sort("-createdAt")
      .limit(20)
      .lean();

    return res.status(200).json({
      success: true,
      data: notifications,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};
