import mongoose from "mongoose";

const studentSectionSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    section: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Section",
      required: true,
      index: true,
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

// Same student cannot be assigned twice to same section
studentSectionSchema.index(
  {
    student: 1,
    section: 1,
  },
  {
    unique: true,
  },
);

export default mongoose.model("StudentSection", studentSectionSchema);
