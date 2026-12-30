
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    loginId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    role: {
      type: String,
      enum: [
        "admin",
        "student",
        "teacher",
        "mentor",
        "accountant",
        "librarian",
      ],
      required: true,
      index: true,
    },

    // Only meaningful when role === "student". Left optional at the
    // schema level so admin/teacher/mentor/accountant users never need it.
    course: {
      type: String,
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

userSchema.index({ loginId: 1 });
userSchema.index({ email: 1 });
userSchema.index({ role: 1, isActive: 1 });
userSchema.index({ createdAt: -1 });

export default mongoose.model("User", userSchema);