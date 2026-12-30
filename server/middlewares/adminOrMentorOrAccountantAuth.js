import jwt from "jsonwebtoken";
import User from "../models/authusers.js";

const adminOrMentorOrAccountantAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Token is required.",
      });
    }

    const token = authHeader.replace("Bearer ", "");
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id)
      .select("_id name role isActive")
      .lean();

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
    }

    // if (!["admin", "mentor", "accountant"].includes(user.role)) {
    //   return res.status(403).json({
    //     success: false,
    //     message: "Admin, Mentor or Accountant access only.",
    //   });
    // }

    if (!["admin", "mentor", "accountant", "librarian"].includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: "Admin, Mentor, Accountant or Librarian access only.",
      });
    }
    
    req.user = user;
    next();
  } catch (error) {
    console.error("Admin/Mentor/Accountant Auth:", error);

    if (error.name === "TokenExpiredError") {
      return res
        .status(401)
        .json({ success: false, message: "Token Expired." });
    }

    if (error.name === "JsonWebTokenError") {
      return res
        .status(401)
        .json({ success: false, message: "Invalid Token." });
    }

    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error." });
  }
};

export default adminOrMentorOrAccountantAuth;
