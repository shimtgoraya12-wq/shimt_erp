import bcrypt from "bcrypt";
import User from "../models/authusers.js";
import Accountant from "../models/accountantschema.js";

export const createAccountant = async (req, res) => {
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
      role: "accountant",
    });

    await Accountant.create({
      user: user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Accountant created successfully.",
    });
  } catch (error) {
    console.error("Create Accountant:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const getAllAccountants = async (req, res) => {
  try {
    const accountants = await Accountant.find()
      .populate("user", "name loginId email isActive")
      .lean();

    return res.status(200).json({
      success: true,
      count: accountants.length,
      accountants,
    });
  } catch (error) {
    console.error("Get Accountants:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const getAccountantById = async (req, res) => {
  try {
    const accountant = await Accountant.findById(req.params.id)
      .populate("user", "name loginId email isActive")
      .lean();

    if (!accountant) {
      return res.status(404).json({
        success: false,
        message: "Accountant not found.",
      });
    }

    return res.status(200).json({
      success: true,
      accountant,
    });
  } catch (error) {
    console.error("Get Accountant:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};
