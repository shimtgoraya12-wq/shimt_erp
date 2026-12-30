import mongoose from "mongoose";

const alumniSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    batchYear: {
      type: Number,
      required: true,
    },
    degree: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    company: {
      type: String,
      required: true,
      trim: true,
    },
    photoUrl: {
      type: String,
    },
    photoFileId: {
      type: String,
    },
    linkedinUrl: {
      type: String,
      trim: true,
    },
    testimonial: {
      type: String,
      trim: true,
      maxlength: 5000,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

alumniSchema.index({ isActive: 1, createdAt: -1 });

export default mongoose.model("Alumni", alumniSchema);
