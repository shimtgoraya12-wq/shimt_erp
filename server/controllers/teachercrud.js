import bcrypt from "bcrypt";
import User from "../models/authusers.js";
import Teacher from "../models/teacherschema.js";

export const createTeacher = async (req, res) => {
  try {
    const { name, loginId, email, password } = req.body;

    if (!name || !loginId || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    const existingUser = await User.findOne({
      $or: [{ loginId: loginId.toLowerCase() }, { email: email.toLowerCase() }],
    }).lean();

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Login ID or Email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 5);

    const user = await User.create({
      name,
      loginId,
      email,
      password: hashedPassword,
      role: "teacher",
    });

    await Teacher.create({
      user: user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Teacher created successfully.",
    });
  } catch (error) {
    console.error("Create Teacher:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const getAllTeachers = async (req, res) => {
  try {
    const teachers = await Teacher.find()
      .populate("user", "name loginId email isActive")
      .lean();

    return res.status(200).json({
      success: true,
      count: teachers.length,
      teachers,
    });
  } catch (error) {
    console.error("Get Teachers:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const getTeacherById = async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id)
      .populate("user", "name loginId email isActive")
      .lean();

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher not found.",
      });
    }

    return res.status(200).json({
      success: true,
      teacher,
    });
  } catch (error) {
    console.error("Get Teacher:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};
