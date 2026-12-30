import BookIssue from "../models/bookissue.js";
import User from "../models/authusers.js";

export const issueBook = async (req, res) => {
  try {
    const { student, bookName, description, returnDate } = req.body;

    if (!student || !bookName || !returnDate) {
      return res.status(400).json({
        success: false,
        message: "Student, book name and return date are required.",
      });
    }

    const studentDoc = await User.findOne({
      _id: student,
      role: "student",
      isActive: true,
    }).lean();

    if (!studentDoc) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    const parsedReturnDate = new Date(returnDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (Number.isNaN(parsedReturnDate.getTime()) || parsedReturnDate < today) {
      return res.status(400).json({
        success: false,
        message: "Return date must be a valid future date.",
      });
    }

    const issue = await BookIssue.create({
      student,
      bookName: bookName.trim(),
      description: description?.trim(),
      returnDate: parsedReturnDate,
      issuedBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Book issued successfully.",
      data: issue,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const getIssuedBooks = async (req, res) => {
  try {
    const { status, search } = req.query;

    const filter = {};

    if (status === "issued" || status === "returned") {
      filter.status = status;
    }

    let studentIds = null;

    if (search?.trim()) {
      const term = search.trim();
      const matchedStudents = await User.find({
        role: "student",
        $or: [
          { name: { $regex: term, $options: "i" } },
          { loginId: { $regex: "^" + term.toLowerCase(), $options: "i" } },
        ],
      })
        .select("_id")
        .lean();

      studentIds = matchedStudents.map((s) => s._id);
      filter.student = { $in: studentIds };
    }

    const issues = await BookIssue.find(filter)
      .populate("student", "name loginId")
      .sort("-createdAt")
      .lean();

    return res.status(200).json({
      success: true,
      data: issues,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const markAsReturned = async (req, res) => {
  try {
    const { id } = req.params;

    const issue = await BookIssue.findById(id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue record not found.",
      });
    }

    if (issue.status === "returned") {
      return res.status(409).json({
        success: false,
        message: "This book is already marked as returned.",
      });
    }

    issue.status = "returned";
    issue.returnedAt = new Date();
    await issue.save();

    return res.status(200).json({
      success: true,
      message: "Book marked as returned.",
      data: issue,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

// Student: their own issued books, identity from token only.
export const getMyBooks = async (req, res) => {
  try {
    const books = await BookIssue.find({ student: req.user._id })
      .sort("-createdAt")
      .lean();

    return res.status(200).json({
      success: true,
      data: books,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const getLibrarianStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalIssued, ongoing, returned, overdue] = await Promise.all([
      BookIssue.countDocuments({}),
      BookIssue.countDocuments({ status: "issued" }),
      BookIssue.countDocuments({ status: "returned" }),
      BookIssue.countDocuments({
        status: "issued",
        returnDate: { $lt: today },
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: { totalIssued, ongoing, returned, overdue },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};