import Fee from "../models/fee.js";
import User from "../models/authusers.js";
import crypto from "crypto";
import razorpayInstance from "../config/razorpay.js";
import Payment from "../models/payment.js";
import { sendPaymentReceivedEmail } from "../config/Paymentemail.js";

// const COURSE_TOTAL_SEMESTERS = {
//   BCA: 6,
//   BBA: 6,
//   MCA: 4,
//   MBA: 4,
//   BTECH: 8,
//   MTECH: 4,
// };

const COURSE_TOTAL_SEMESTERS = {
  BCA: 6,
  "BCA DIPLOMA 6 MONTH": 1,
  "BCA DIPLOMA 1 YEAR": 2,
  "B.COM (H)": 6,
  BBA: 6,
  "B.SC (FD)": 6,
  BHMCT: 8,
};

export const createFeeStructure = async (req, res) => {
  try {
    const { student, startSemester, amount } = req.body;

    if (!student || !startSemester || amount === undefined || amount === null) {
      return res.status(400).json({
        success: false,
        message: "Student, starting semester and amount are required.",
      });
    }

    if (amount < 0) {
      return res.status(400).json({
        success: false,
        message: "Amount cannot be negative.",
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

    if (!studentDoc.course) {
      return res.status(400).json({
        success: false,
        message: "This student has no course assigned.",
      });
    }

    const totalSemesters = COURSE_TOTAL_SEMESTERS[studentDoc.course];

    if (!totalSemesters) {
      return res.status(400).json({
        success: false,
        message: "Unknown course — cannot determine total semesters.",
      });
    }

    const startSem = Number(startSemester);

    if (startSem < 1 || startSem > totalSemesters) {
      return res.status(400).json({
        success: false,
        message: `Starting semester must be between 1 and ${totalSemesters} for ${studentDoc.course}.`,
      });
    }

    const existingFees = await Fee.find({ student }).select("semester").lean();
    const existingSemesters = new Set(existingFees.map((f) => f.semester));

    const semestersToCreate = [];
    for (let sem = startSem; sem <= totalSemesters; sem += 1) {
      if (!existingSemesters.has(sem)) {
        semestersToCreate.push(sem);
      }
    }

    if (semestersToCreate.length === 0) {
      return res.status(409).json({
        success: false,
        message: "Fee structure already exists for all applicable semesters.",
      });
    }

    const docs = semestersToCreate.map((sem) => ({
      student,
      course: studentDoc.course,
      semester: sem,
      amount,
      paidAmount: 0,
      createdBy: req.user._id,
    }));

    await Fee.insertMany(docs);

    return res.status(201).json({
      success: true,
      message: `Fee structure created for ${docs.length} semester(s).`,
    });
  } catch (error) {
    console.error(error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Fee record already exists for one of these semesters.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const getStudentFees = async (req, res) => {
  try {
    const { studentId } = req.params;

    const fees = await Fee.find({ student: studentId }).sort("semester").lean();

    return res.status(200).json({
      success: true,
      data: fees,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const updateFeeAmount = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount } = req.body;

    if (amount === undefined || amount === null || amount < 0) {
      return res.status(400).json({
        success: false,
        message: "A valid non-negative amount is required.",
      });
    }

    const fee = await Fee.findById(id);

    if (!fee) {
      return res.status(404).json({
        success: false,
        message: "Fee record not found.",
      });
    }

    if (amount < fee.paidAmount) {
      return res.status(400).json({
        success: false,
        message: "Amount cannot be less than the amount already paid.",
      });
    }

    fee.amount = amount;
    await fee.save();

    return res.status(200).json({
      success: true,
      message: "Fee amount updated successfully.",
      data: fee,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const payFee = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, method } = req.body;

    if (amount === undefined || amount === null || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "A valid positive payment amount is required.",
      });
    }

    const allowedMethods = ["cash", "upi", "cheque", "other"];
    const paymentMethod = allowedMethods.includes(method) ? method : "cash";

    const fee = await Fee.findById(id);

    if (!fee) {
      return res.status(404).json({
        success: false,
        message: "Fee record not found.",
      });
    }

    const newPaidAmount = fee.paidAmount + amount;

    if (newPaidAmount > fee.amount) {
      return res.status(400).json({
        success: false,
        message: `Payment exceeds due amount. Remaining balance is ${fee.amount - fee.paidAmount}.`,
      });
    }

    fee.paidAmount = newPaidAmount;
    await fee.save();

    await Payment.create({
      student: fee.student,
      fee: fee._id,
      amount,
      method: paymentMethod,
      recordedBy: req.user._id,
    });

    // Fire-and-forget: email failure should never block the payment response
    const studentDoc = await User.findById(fee.student)
      .select("name email loginId")
      .lean();

    if (studentDoc) {
      sendPaymentReceivedEmail({
        studentName: studentDoc.name,
        studentEmail: studentDoc.email,
        loginId: studentDoc.loginId,
        course: fee.course,
        semester: fee.semester,
        amountPaid: amount,
        totalAmount: fee.amount,
        paidAmount: fee.paidAmount,
        method: paymentMethod,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Payment recorded successfully.",
      data: fee,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

// Student's own fee records — identity from token, not a URL param.
export const getMyFees = async (req, res) => {
  try {
    const fees = await Fee.find({ student: req.user._id })
      .sort("semester")
      .lean();

    return res.status(200).json({
      success: true,
      data: fees,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const createRazorpayOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "A valid positive amount is required.",
      });
    }

    const fee = await Fee.findOne({ _id: id, student: req.user._id });

    if (!fee) {
      return res.status(404).json({
        success: false,
        message: "Fee record not found.",
      });
    }

    const balance = fee.amount - fee.paidAmount;

    if (amount > balance) {
      return res.status(400).json({
        success: false,
        message: `Amount exceeds remaining balance of ₹${balance}.`,
      });
    }

    // Razorpay expects amount in paise
    const order = await razorpayInstance.orders.create({
      amount: Math.round(amount * 100),
      currency: "INR",
      receipt: `fee_${Date.now()}`,
      notes: {
        feeId: fee._id.toString(),
        studentId: req.user._id.toString(),
      },
    });

    return res.status(200).json({
      success: true,
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        feeId: fee._id,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Failed to create payment order.",
    });
  }
};

export const verifyRazorpayPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      feeId,
      amount,
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature ||
      !feeId ||
      !amount
    ) {
      return res.status(400).json({
        success: false,
        message: "Incomplete payment verification data.",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Payment verification failed. Signature mismatch.",
      });
    }

    const alreadyProcessed = await Payment.findOne({
      razorpayPaymentId: razorpay_payment_id,
    }).lean();

    if (alreadyProcessed) {
      return res.status(200).json({
        success: true,
        message: "Payment already recorded.",
      });
    }

    const fee = await Fee.findOne({ _id: feeId, student: req.user._id });

    if (!fee) {
      return res.status(404).json({
        success: false,
        message: "Fee record not found.",
      });
    }

    const newPaidAmount = fee.paidAmount + amount;

    if (newPaidAmount > fee.amount) {
      return res.status(400).json({
        success: false,
        message: "Payment amount exceeds due fee.",
      });
    }

    fee.paidAmount = newPaidAmount;
    await fee.save();

    await Payment.create({
      student: req.user._id,
      fee: fee._id,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      amount,
      method: "razorpay",
      recordedBy: req.user._id,
    });

    // Fire-and-forget: email failure should never block the payment response
    sendPaymentReceivedEmail({
      studentName: req.user.name,
      studentEmail: req.user.email,
      loginId: req.user.loginId,
      course: fee.course,
      semester: fee.semester,
      amountPaid: amount,
      totalAmount: fee.amount,
      paidAmount: fee.paidAmount,
      method: "razorpay",
    });

    return res.status(200).json({
      success: true,
      message: "Payment successful. Fee updated.",
      data: fee,
    });
  } catch (error) {
    console.error(error);

    if (error.code === 11000) {
      return res.status(200).json({
        success: true,
        message: "Payment already recorded.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

// export const getFeeAnalytics = async (req, res) => {
//   try {
//     const currentYear = new Date().getFullYear();
//     const yearStart = new Date(currentYear, 0, 1);
//     const yearEnd = new Date(currentYear + 1, 0, 1);

//     // Overall totals across ALL fee records (combined, no course filter)
//     const totalsAgg = await Fee.aggregate([
//       {
//         $group: {
//           _id: null,
//           totalAmount: { $sum: "$amount" },
//           totalPaid: { $sum: "$paidAmount" },
//         },
//       },
//     ]);

//     const totalAmount = totalsAgg[0]?.totalAmount ?? 0;
//     const totalPaid = totalsAgg[0]?.totalPaid ?? 0;
//     const totalPending = totalAmount - totalPaid;

//     // Monthly collection for the current year (Jan–Dec), from actual
//     // Payment log entries — this is when money was actually received.
//     const monthlyAgg = await Payment.aggregate([
//       {
//         $match: {
//           createdAt: { $gte: yearStart, $lt: yearEnd },
//         },
//       },
//       {
//         $group: {
//           _id: { $month: "$createdAt" },
//           total: { $sum: "$amount" },
//         },
//       },
//     ]);

//     const monthlyMap = new Map(monthlyAgg.map((m) => [m._id, m.total]));
//     const MONTH_LABELS = [
//       "Jan",
//       "Feb",
//       "Mar",
//       "Apr",
//       "May",
//       "Jun",
//       "Jul",
//       "Aug",
//       "Sep",
//       "Oct",
//       "Nov",
//       "Dec",
//     ];

//     const monthly = MONTH_LABELS.map((label, index) => ({
//       month: label,
//       amount: monthlyMap.get(index + 1) ?? 0,
//     }));

//     // Yearly totals — all years that have any payment activity
//     const yearlyAgg = await Payment.aggregate([
//       {
//         $group: {
//           _id: { $year: "$createdAt" },
//           total: { $sum: "$amount" },
//         },
//       },
//       { $sort: { _id: 1 } },
//     ]);

//     const yearly = yearlyAgg.map((y) => ({ year: y._id, amount: y.total }));

//     return res.status(200).json({
//       success: true,
//       data: {
//         totalAmount,
//         totalPaid,
//         totalPending,
//         currentYear,
//         monthly,
//         yearly,
//       },
//     });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal Server Error.",
//     });
//   }
// };

export const getFeeAnalytics = async (req, res) => {
  try {
    const { course, semester } = req.query;

    const currentYear = new Date().getFullYear();
    const yearStart = new Date(currentYear, 0, 1);
    const yearEnd = new Date(currentYear + 1, 0, 1);

    const feeFilter = {};
    if (course && course !== "all") feeFilter.course = course.toUpperCase();
    if (semester) feeFilter.semester = Number(semester);

    // Totals SCOPED to the selected course/semester (falls back to
    // everything if neither is selected)
    const totalsAgg = await Fee.aggregate([
      { $match: feeFilter },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "$amount" },
          totalPaid: { $sum: "$paidAmount" },
        },
      },
    ]);

    const totalAmount = totalsAgg[0]?.totalAmount ?? 0;
    const totalPaid = totalsAgg[0]?.totalPaid ?? 0;
    const totalPending = totalAmount - totalPaid;

    // Payment log needs a lookup to Fee to know each payment's course/semester,
    // since Payment itself doesn't store those directly.
    const paymentFilterStages = [];

    if (Object.keys(feeFilter).length > 0) {
      const matchOnFeeDoc = {};
      Object.entries(feeFilter).forEach(([key, value]) => {
        matchOnFeeDoc[`feeDoc.${key}`] = value;
      });

      paymentFilterStages.push(
        {
          $lookup: {
            from: "fees",
            localField: "fee",
            foreignField: "_id",
            as: "feeDoc",
          },
        },
        { $unwind: "$feeDoc" },
        { $match: matchOnFeeDoc },
      );
    }

    // Monthly collection for the current year (Jan–Dec), scoped to the
    // selected course/semester
    const monthlyAgg = await Payment.aggregate([
      ...paymentFilterStages,
      { $match: { createdAt: { $gte: yearStart, $lt: yearEnd } } },
      {
        $group: {
          _id: { $month: "$createdAt" },
          total: { $sum: "$amount" },
        },
      },
    ]);

    const monthlyMap = new Map(monthlyAgg.map((m) => [m._id, m.total]));
    const MONTH_LABELS = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    const monthly = MONTH_LABELS.map((label, index) => ({
      month: label,
      amount: monthlyMap.get(index + 1) ?? 0,
    }));

    // Yearly totals, scoped to the selected course/semester
    const yearlyAgg = await Payment.aggregate([
      ...paymentFilterStages,
      {
        $group: {
          _id: { $year: "$createdAt" },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const yearly = yearlyAgg.map((y) => ({ year: y._id, amount: y.total }));

    // Course-wise summary — always shown regardless of filter, so the
    // accountant can see the breakdown across every course at a glance.
    const courseWiseAgg = await Fee.aggregate([
      {
        $group: {
          _id: "$course",
          totalAmount: { $sum: "$amount" },
          totalPaid: { $sum: "$paidAmount" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const courseWise = courseWiseAgg.map((c) => ({
      course: c._id,
      totalAmount: c.totalAmount,
      totalPaid: c.totalPaid,
      totalPending: c.totalAmount - c.totalPaid,
    }));

    // Semester-wise breakdown — only meaningful once a specific course is
    // selected (semesters aren't comparable across different courses).
    let semesterWise = [];

    if (course && course !== "all") {
      const semesterAgg = await Fee.aggregate([
        { $match: { course: course.toUpperCase() } },
        {
          $group: {
            _id: "$semester",
            totalAmount: { $sum: "$amount" },
            totalPaid: { $sum: "$paidAmount" },
          },
        },
        { $sort: { _id: 1 } },
      ]);

      semesterWise = semesterAgg.map((s) => ({
        semester: s._id,
        totalAmount: s.totalAmount,
        totalPaid: s.totalPaid,
        totalPending: s.totalAmount - s.totalPaid,
      }));
    }

    return res.status(200).json({
      success: true,
      data: {
        totalAmount,
        totalPaid,
        totalPending,
        currentYear,
        monthly,
        yearly,
        courseWise,
        semesterWise,
        selectedCourse:
          course && course !== "all" ? course.toUpperCase() : null,
        selectedSemester: semester ? Number(semester) : null,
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