import User from "../models/authusers.js";
import bcrypt from "bcrypt";

const ALLOWED_SORT_FIELDS = [
  "name",
  "-name",
  "loginId",
  "-loginId",
  "email",
  "-email",
  "createdAt",
  "-createdAt",
];

export const createUser = async (req, res) => {
  try {
    let { name, loginId, email, password, role, course } = req.body;

    name = name?.trim();
    loginId = loginId?.trim().toLowerCase();
    email = email?.trim().toLowerCase();

    if (!name || !loginId || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    // Course applies ONLY to students — other 4 roles skip this entirely
    if (role === "student") {
      if (!course) {
        return res.status(400).json({
          success: false,
          message: "Course is required for students.",
        });
      }
      course = course.trim().toUpperCase();
    } else {
      course = undefined; // ignore course if some other role accidentally sends it
    }

    const existingUser = await User.findOne({
      $or: [{ loginId }, { email }],
    }).lean();

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Login ID or Email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      loginId,
      email,
      password: hashedPassword,
      role,
      ...(role === "student" && { course }),
    });

    return res.status(201).json({
      success: true,
      message: "User created successfully.",
      data: {
        _id: user._id,
        name: user.name,
        loginId: user.loginId,
        email: user.email,
        role: user.role,
        course: user.course,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    console.error(error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Login ID or Email already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const getUsers = async (req, res) => {
  try {
    let {
      page = 1,
      limit = 20,
      search = "",
      role,
      status,
      course,
      sort = "-createdAt",
    } = req.query;

    page = Math.max(parseInt(page) || 1, 1);
    limit = Math.min(parseInt(limit) || 20, 100);

    if (!ALLOWED_SORT_FIELDS.includes(sort)) {
      sort = "-createdAt";
    }

    const filter = {};

    // Search by Login ID
    if (search.trim()) {
      filter.loginId = {
        $regex: "^" + search.trim().toLowerCase(),
        $options: "i",
      };
    }

    // Role Filter
    if (role && role !== "all") {
      filter.role = role;
    }
    // Course Filter  ⬅️ ADD THIS BLOCK
    if (course && course !== "all") {
      filter.course = { $regex: `^${course}$`, $options: "i" };
    }
    // Active / Inactive Filter
    if (status === "true") {
      filter.isActive = true;
    } else if (status === "false") {
      filter.isActive = false;
    }

    const totalUsers = await User.countDocuments(filter);

    const users = await User.find(filter)
      .select("-password")
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    return res.status(200).json({
      success: true,
      message: "Users fetched successfully.",
      data: users,
      pagination: {
        totalUsers,
        totalPages: Math.ceil(totalUsers / limit),
        currentPage: page,
        limit,
        hasNext: page < Math.ceil(totalUsers / limit),
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false.",
      });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { isActive },
      {
        new: true,
        runValidators: true,
      },
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `User ${isActive ? "activated" : "deactivated"} successfully.`,
      data: user,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

// Current logged-in user's own profile (name, loginId, email, role).
// Works for whichever auth middleware protects the route — identity
// always comes from the verified token via req.user._id, never a param.
export const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("name loginId email role course isActive")
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};


export const getAdminStats = async (req, res) => {
  try {
    const roleCounts = await User.aggregate([
      {
        $match: {
          isActive: true,
        },
      },
      {
        $group: {
          _id: "$role",
          count: {
            $sum: 1,
          },
        },
      },
    ]);

    const counts = {
      admin: 0,
      student: 0,
      teacher: 0,
      mentor: 0,
      accountant: 0,
      librarian: 0,
    };

    roleCounts.forEach((item) => {
      counts[item._id] = item.count;
    });

    return res.status(200).json({
      success: true,
      data: {
        totalUsers:
          counts.admin +
          counts.student +
          counts.teacher +
          counts.mentor +
          counts.accountant +
          counts.librarian,

        admins: counts.admin,
        students: counts.student,
        teachers: counts.teacher,
        mentors: counts.mentor,
        accountants: counts.accountant,
        librarians: counts.librarian,
      },
    });
  } catch (error) {
    console.error("Admin Stats:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};