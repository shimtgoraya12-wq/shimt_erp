import mongoose from "mongoose";

const studentProfileSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    phoneNumber: {
      type: String,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
      maxlength: 300,
    },
    fatherName: {
      type: String,
      trim: true,
    },
    profileImageUrl: {
      type: String,
    },
    profileImageFileId: {
      type: String,
    },
  },
  { timestamps: true },
);

export default mongoose.model("StudentProfile", studentProfileSchema);
