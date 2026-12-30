// import mongoose from "mongoose";

// const paymentSchema = new mongoose.Schema(
//   {
//     student: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: true,
//       index: true,
//     },
//     fee: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Fee",
//       required: true,
//       index: true,
//     },
//     razorpayOrderId: {
//       type: String,
//       required: true,
//     },
//     razorpayPaymentId: {
//       type: String,
//       required: true,
//       unique: true, // prevents the same payment from ever being applied twice
//     },
//     amount: {
//       type: Number,
//       required: true,
//       min: 1,
//     },
//     status: {
//       type: String,
//       enum: ["success"],
//       default: "success",
//     },
//   },
//   { timestamps: true },
// );

// export default mongoose.model("Payment", paymentSchema);

import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    fee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Fee",
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    method: {
      type: String,
      enum: ["cash", "upi", "cheque", "razorpay", "other"],
      required: true,
      default: "cash",
    },
    razorpayOrderId: {
      type: String,
    },
    razorpayPaymentId: {
      type: String,
      unique: true,
      sparse: true, // allows multiple manual payments with no razorpayPaymentId
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

paymentSchema.index({ createdAt: 1 });

export default mongoose.model("Payment", paymentSchema);