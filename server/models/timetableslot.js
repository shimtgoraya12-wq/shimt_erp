import mongoose from "mongoose";

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const TOTAL_PERIODS = 8;

const timetableSlotSchema = new mongoose.Schema(
  {
    section: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Section",
      required: true,
      index: true,
    },
    day: {
      type: String,
      enum: DAYS,
      required: true,
    },
    period: {
      type: Number,
      required: true,
      min: 1,
      max: TOTAL_PERIODS,
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    location: {
      type: String,
      trim: true,
      maxlength: 100,
    },
  },
  { timestamps: true },
);

// One lecture per section/day/period slot
timetableSlotSchema.index({ section: 1, day: 1, period: 1 }, { unique: true });

export default mongoose.model("TimetableSlot", timetableSlotSchema);
