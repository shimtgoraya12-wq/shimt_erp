import User from "../models/authusers.js";
import StudentProfile from "../models/studentschema.js";
import StudentSection from "../models/studentsection.js";
import imagekit from "../config/imagekit.js";

export const getMyFullProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("name email loginId course role")
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const extraProfile = await StudentProfile.findOne({
      student: req.user._id,
    }).lean();

    // Guard against stale data: only consider an assignment valid if BOTH
    // the assignment itself AND its section are active. If duplicate
    // active assignments ever exist (e.g. from a past bug), pick the most
    // recently created one so profile always reflects the latest section.
    const assignments = await StudentSection.find({
      student: req.user._id,
      isActive: true,
    })
      .populate("section", "sectionName course year semester isActive")
      .sort("-createdAt")
      .lean();

    const validAssignment = assignments.find((a) => a.section?.isActive);

    const sectionInfo = validAssignment?.section
      ? {
          sectionName: validAssignment.section.sectionName,
          course: validAssignment.section.course,
          year: validAssignment.section.year,
          semester: validAssignment.section.semester,
        }
      : null;

    return res.status(200).json({
      success: true,
      data: {
        name: user.name,
        email: user.email,
        loginId: user.loginId,
        course: user.course,
        sectionInfo,
        phoneNumber: extraProfile?.phoneNumber ?? "",
        address: extraProfile?.address ?? "",
        fatherName: extraProfile?.fatherName ?? "",
        profileImageUrl: extraProfile?.profileImageUrl ?? null,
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

export const updateMyProfile = async (req, res) => {
  try {
    const { phoneNumber, address, fatherName } = req.body;

    const updates = {};

    if (phoneNumber !== undefined) updates.phoneNumber = phoneNumber.trim();
    if (fatherName !== undefined) updates.fatherName = fatherName.trim();
    if (address !== undefined) {
      const trimmedAddress = address.trim();

      if (trimmedAddress.length > 300) {
        return res.status(400).json({
          success: false,
          message: "Address must be under 300 characters.",
        });
      }

      updates.address = trimmedAddress;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided to update.",
      });
    }

    const profile = await StudentProfile.findOneAndUpdate(
      { student: req.user._id },
      { $set: updates, $setOnInsert: { student: req.user._id } },
      { new: true, upsert: true, runValidators: true },
    );

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      data: profile,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const updateMyProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "An image file is required.",
      });
    }

    const existingProfile = await StudentProfile.findOne({
      student: req.user._id,
    }).lean();

    const uploadResult = await imagekit.upload({
      file: req.file.buffer,
      fileName: req.file.originalname,
      folder: `/profile-images/${req.user._id}`,
      useUniqueFileName: true,
    });

    // Clean up the old image so ImageKit storage doesn't accumulate orphans
    if (existingProfile?.profileImageFileId) {
      try {
        await imagekit.deleteFile(existingProfile.profileImageFileId);
      } catch (cleanupError) {
        console.error("Failed to delete old profile image:", cleanupError);
      }
    }

    const profile = await StudentProfile.findOneAndUpdate(
      { student: req.user._id },
      {
        $set: {
          profileImageUrl: uploadResult.url,
          profileImageFileId: uploadResult.fileId,
        },
        $setOnInsert: { student: req.user._id },
      },
      { new: true, upsert: true, runValidators: true },
    );

    return res.status(200).json({
      success: true,
      message: "Profile image updated successfully.",
      data: {
        profileImageUrl: profile.profileImageUrl,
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
