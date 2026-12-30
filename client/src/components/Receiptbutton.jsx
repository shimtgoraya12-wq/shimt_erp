import { memo, useCallback } from "react";
import { Download } from "lucide-react";
import { generateFeeReceipt } from "./generatefeereceipt";

const ReceiptButton = memo(function ReceiptButton({
  fee,
  student,
  paymentAmount,
  paymentDate,
  receiptNo,
  variant = "outline", // "outline" | "solid"
  className,
}) {
  const handleDownload = useCallback(() => {
    generateFeeReceipt({
      studentName: student?.name,
      loginId: student?.loginId,
      course: fee?.course,
      semester: fee?.semester,
      totalAmount: fee?.amount,
      paidAmount: fee?.paidAmount,
      paymentAmount,
      paymentDate,
      receiptNo:
        receiptNo ||
        `RC-${String(fee?._id || "")
          .slice(-6)
          .toUpperCase()}`,
    });
  }, [fee, student, paymentAmount, paymentDate, receiptNo]);

  const baseClass =
    "flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40";

  const variantClass =
    variant === "solid"
      ? "bg-[#0038a8] text-white hover:bg-[#002d87]"
      : "border border-blue-200 text-[#0038a8] hover:bg-blue-50";

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={!fee || (fee.paidAmount ?? 0) <= 0}
      className={className || `${baseClass} ${variantClass}`}
    >
      <Download size={14} />
      Download Receipt
    </button>
  );
});

export default ReceiptButton;
