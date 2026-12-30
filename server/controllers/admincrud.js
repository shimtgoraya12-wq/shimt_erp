import bcrypt from "bcrypt";
import User from "../models/authusers.js";

export const createadmin = async (req, res) => {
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
      role: "admin",
    });


    return res.status(201).json({
      success: true,
      message: "Admin created successfully.",
    });
  } catch (error) {
    console.error("Create Admin:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};
