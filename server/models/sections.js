import mongoose from "mongoose";

const sectionSchema = new mongoose.Schema(
  {
    sectionName: {
      type: String,
      required: true,
      trim: true,
    },

    course: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      enum: [
        "BCA",
        "BCA DIPLOMA 6 MONTH",
        "BCA DIPLOMA 1 YEAR",
        "B.COM (H)",
        "BBA",
        "B.SC (FD)",
        "BHMCT",
      ],
    },

    year: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    semester: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
    },

    mentor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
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

sectionSchema.index(
  {
    course: 1,
    year: 1,
    semester: 1,
    sectionName: 1,
  },
  {
    unique: true,
  },
);

sectionSchema.index({ mentor: 1 });

export default mongoose.model("Section", sectionSchema);
