import bcrypt from "bcrypt";
import User from "../models/authusers.js";
import Mentor from "../models/mentorschema.js";

export const createMentor = async (req, res) => {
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
      role: "mentor",
    });

    await Mentor.create({
      user: user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Mentor created successfully.",
    });
  } catch (error) {
    console.error("Create Mentor:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const getAllMentors = async (req, res) => {
  try {
    const mentors = await Mentor.find()
      .populate("user", "name loginId email isActive")
      .lean();

    return res.status(200).json({
      success: true,
      count: mentors.length,
      mentors,
    });
  } catch (error) {
    console.error("Get Mentors:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const getMentorById = async (req, res) => {
  try {
    const mentor = await Mentor.findById(req.params.id)
      .populate("user", "name loginId email isActive")
      .lean();

    if (!mentor) {
      return res.status(404).json({
        success: false,
        message: "Mentor not found.",
      });
    }

    return res.status(200).json({
      success: true,
      mentor,
    });
  } catch (error) {
    console.error("Get Mentor:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};
