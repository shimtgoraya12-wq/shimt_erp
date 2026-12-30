import Alumni from "../models/alumni.js";
import imagekit from "../config/imagekit.js";

export const createAlumni = async (req, res) => {
  try {
    const { name, batchYear, degree, role, company, linkedinUrl, testimonial } =
      req.body;

    if (!name || !batchYear || !degree || !role || !company) {
      return res.status(400).json({
        success: false,
        message: "Name, batch year, degree, role and company are required.",
      });
    }

    const parsedYear = Number(batchYear);

    if (
      !Number.isInteger(parsedYear) ||
      parsedYear < 1980 ||
      parsedYear > 2100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid batch year.",
      });
    }

    let photoUrl;
    let photoFileId;

    if (req.file) {
      const uploadResult = await imagekit.upload({
        file: req.file.buffer,
        fileName: req.file.originalname,
        folder: "/alumni-photos",
        useUniqueFileName: true,
      });

      photoUrl = uploadResult.url;
      photoFileId = uploadResult.fileId;
    }

    const alumni = await Alumni.create({
      name: name.trim(),
      batchYear: parsedYear,
      degree: degree.trim(),
      role: role.trim(),
      company: company.trim(),
      photoUrl,
      photoFileId,
      linkedinUrl: linkedinUrl?.trim(),
      testimonial: testimonial?.trim(),
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Alumni record added successfully.",
      data: alumni,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error.",
    });
  }
};

export const getAlumni = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (status === "true") {
      filter.isActive = true;
    } else if (status === "false") {
      filter.isActive = false;
    }

    const alumni = await Alumni.find(filter).sort("-createdAt").lean();

    return res.status(200).json({
      success: true,
      data: alumni,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const updateAlumniStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false.",
      });
    }

    const alumni = await Alumni.findByIdAndUpdate(
      id,
      { isActive },
      { new: true, runValidators: true },
    );

    if (!alumni) {
      return res.status(404).json({
        success: false,
        message: "Alumni record not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Alumni record ${isActive ? "shown" : "hidden"} successfully.`,
      data: alumni,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const deleteAlumni = async (req, res) => {
  try {
    const { id } = req.params;

    const alumni = await Alumni.findById(id);

    if (!alumni) {
      return res.status(404).json({
        success: false,
        message: "Alumni record not found.",
      });
    }

    if (alumni.photoFileId) {
      try {
        await imagekit.deleteFile(alumni.photoFileId);
      } catch (cleanupError) {
        console.error("Failed to delete alumni photo:", cleanupError);
      }
    }

    await Alumni.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Alumni record deleted successfully.",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

// Anyone logged in (student included) — only active records
export const getPublicAlumni = async (req, res) => {
  try {
    const alumni = await Alumni.find({ isActive: true })
      .select(
        "name batchYear degree role company photoUrl linkedinUrl testimonial",
      )
      .sort("-createdAt")
      .lean();

    return res.status(200).json({
      success: true,
      data: alumni,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};
