// controllers/passwordController.js
import bcrypt from "bcrypt";
import User from "../models/authusers.js";
import PasswordResetOtp from "../models/passwordreset.js";
import { sendOtpMail } from "../config/sendmailforp.js";

const OTP_EXPIRY_MINUTES = 10;
const SALT_ROUNDS = 10;

const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// FORGOT PASSWORD - SEND OTP
export const sendForgotPasswordOtp = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    const user = await User.findOne({ email, isActive: true }).lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    await PasswordResetOtp.deleteMany({
      email,
      purpose: "forgot_password",
    });

    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await PasswordResetOtp.create({
      email,
      otp,
      purpose: "forgot_password",
      expiresAt,
    });

    await sendOtpMail(email, otp);

    return res.status(200).json({
      success: true,
      message: "OTP sent successfully.",
    });
  } catch (error) {
    console.error("sendForgotPasswordOtp error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to send OTP.",
    });
  }
};

// FORGOT PASSWORD - VERIFY OTP + RESET PASSWORD
export const verifyForgotPasswordOtpAndResetPassword = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const otp = req.body.otp?.trim();
    const newPassword = req.body.newPassword?.trim();

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Email, otp and newPassword are required.",
      });
    }

    const otpDoc = await PasswordResetOtp.findOne({
      email,
      otp,
      purpose: "forgot_password",
    });

    if (!otpDoc) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP.",
      });
    }

    if (otpDoc.expiresAt < new Date()) {
      await PasswordResetOtp.deleteMany({
        email,
        purpose: "forgot_password",
      });

      return res.status(400).json({
        success: false,
        message: "OTP expired.",
      });
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    user.password = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await user.save();

    await PasswordResetOtp.deleteMany({
      email,
      purpose: "forgot_password",
    });

    return res.status(200).json({
      success: true,
      message: "Password reset successfully.",
    });
  } catch (error) {
    console.error("verifyForgotPasswordOtpAndResetPassword error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to reset password.",
    });
  }
};

// UPDATE PASSWORD - SEND OTP
export const sendUpdatePasswordOtp = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    const user = await User.findOne({ email, isActive: true }).lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    await PasswordResetOtp.deleteMany({
      email,
      purpose: "update_password",
    });

    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await PasswordResetOtp.create({
      email,
      otp,
      purpose: "update_password",
      expiresAt,
    });

    await sendOtpMail(email, otp);

    return res.status(200).json({
      success: true,
      message: "OTP sent successfully.",
    });
  } catch (error) {
    console.error("sendUpdatePasswordOtp error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to send OTP.",
    });
  }
};

// UPDATE PASSWORD - VERIFY OTP + UPDATE PASSWORD
export const verifyUpdatePasswordOtpAndUpdatePassword = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const otp = req.body.otp?.trim();
    const newPassword = req.body.newPassword?.trim();

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Email, otp and newPassword are required.",
      });
    }

    const otpDoc = await PasswordResetOtp.findOne({
      email,
      otp,
      purpose: "update_password",
    });

    if (!otpDoc) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP.",
      });
    }

    if (otpDoc.expiresAt < new Date()) {
      await PasswordResetOtp.deleteMany({
        email,
        purpose: "update_password",
      });

      return res.status(400).json({
        success: false,
        message: "OTP expired.",
      });
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    user.password = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await user.save();

    await PasswordResetOtp.deleteMany({
      email,
      purpose: "update_password",
    });

    return res.status(200).json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (error) {
    console.error("verifyUpdatePasswordOtpAndUpdatePassword error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update password.",
    });
  }
};
