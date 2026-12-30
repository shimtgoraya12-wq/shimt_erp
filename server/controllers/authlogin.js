import bcrypt from "bcrypt";
import User from "../models/authusers.js";
import generateToken from "../config/generatetoken.js";

export const login = async (req, res) => {
  try {
    let { loginId, password } = req.body;

    if (!loginId || !password) {
      return res.status(400).json({
        success: false,
        message: "Login ID and Password are required.",
      });
    }

    loginId = loginId.trim().toLowerCase();

    const user = await User.findOne({
      loginId,
    }).select("+password");

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Invalid Login ID or Password.",
      });
    }

    const isPasswordMatched = await bcrypt.compare(password, user.password);

    if (!isPasswordMatched) {
      return res.status(401).json({
        success: false,
        message: "Invalid Login ID or Password.",
      });
    }

    const token = generateToken(user);

    const userData = user.toObject();
    delete userData.password;

    return res.status(200).json({
      success: true,
      message: "Login Successful.",
      token,
      user: userData,
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};


