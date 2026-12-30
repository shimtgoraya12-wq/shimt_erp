import jsPDF from "jspdf";

/**
 * Generates and downloads a fee payment receipt as a PDF.
 *
 * @param {Object} params
 * @param {string} params.studentName
 * @param {string} params.loginId
 * @param {string} params.course
 * @param {number} params.semester
 * @param {number} params.totalAmount      - total fee for this semester
 * @param {number} params.paidAmount       - total paid so far (after this payment)
 * @param {number} [params.paymentAmount]  - amount paid in THIS transaction (optional)
 * @param {Date|string} [params.paymentDate]
 * @param {string} [params.receiptNo]
 * @param {string} [params.instituteName]
 */
export const generateFeeReceipt = ({
  studentName = "-",
  loginId = "-",
  course = "-",
  semester,
  totalAmount = 0,
  paidAmount = 0,
  paymentAmount,
  paymentDate = new Date(),
  receiptNo,
  instituteName = "Your College Name",
}) => {
  const balance = Math.max(totalAmount - paidAmount, 0);
  const status =
    balance === 0 ? "PAID" : paidAmount > 0 ? "PARTIALLY PAID" : "PENDING";

  const formattedDate = new Date(paymentDate).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const finalReceiptNo = receiptNo || `RC-${Date.now().toString().slice(-8)}`;

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 48;
  let y = 60;

  // ---------- Header ----------
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(0, 56, 168); // #0038a8
  doc.text(instituteName, marginX, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(120, 120, 120);
  doc.text("Fee Payment Receipt", marginX, y + 16);

  doc.setFontSize(10);
  doc.setTextColor(60, 60, 60);
  doc.text(`Receipt No: ${finalReceiptNo}`, pageWidth - marginX, y, {
    align: "right",
  });
  doc.text(`Date: ${formattedDate}`, pageWidth - marginX, y + 16, {
    align: "right",
  });

  y += 34;
  doc.setDrawColor(0, 56, 168);
  doc.setLineWidth(1.2);
  doc.line(marginX, y, pageWidth - marginX, y);

  // ---------- Student details ----------
  y += 30;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(20, 20, 20);
  doc.text("Student Details", marginX, y);

  y += 10;
  doc.setDrawColor(230, 230, 230);
  doc.setLineWidth(0.5);
  doc.line(marginX, y, pageWidth - marginX, y);

  const detailRow = (label, value, rowY) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(120, 120, 120);
    doc.text(label, marginX, rowY);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 30, 30);
    doc.text(String(value), marginX + 140, rowY);
  };

  y += 26;
  detailRow("Student Name", studentName, y);
  y += 22;
  detailRow("Login ID", loginId, y);
  y += 22;
  detailRow("Course", course, y);
  y += 22;
  detailRow("Semester", semester, y);

  // ---------- Fee details box ----------
  y += 34;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(20, 20, 20);
  doc.text("Fee Details", marginX, y);

  y += 10;
  doc.line(marginX, y, pageWidth - marginX, y);

  const boxTop = y + 14;
  const boxHeight = 128;
  doc.setDrawColor(230, 230, 230);
  doc.setFillColor(250, 250, 252);
  doc.roundedRect(
    marginX,
    boxTop,
    pageWidth - marginX * 2,
    boxHeight,
    6,
    6,
    "FD",
  );

  let rowY = boxTop + 26;
  const labelX = marginX + 20;
  const valueX = pageWidth - marginX - 20;

  const feeRow = (label, value, bold = false, color = [30, 30, 30]) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.setTextColor(100, 100, 100);
    doc.text(label, labelX, rowY);

    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(bold ? 11.5 : 10.5);
    doc.setTextColor(...color);
    doc.text(String(value), valueX, rowY, { align: "right" });

    rowY += 24;
  };

  feeRow("Total Semester Fee", `Rs. ${totalAmount.toLocaleString("en-IN")}`);

  if (paymentAmount !== undefined && paymentAmount !== null) {
    feeRow(
      "Amount Paid (this payment)",
      `Rs. ${paymentAmount.toLocaleString("en-IN")}`,
      false,
      [16, 150, 90],
    );
  }

  feeRow(
    "Total Paid Till Date",
    `Rs. ${paidAmount.toLocaleString("en-IN")}`,
    false,
    [16, 150, 90],
  );

  feeRow(
    "Balance Due",
    `Rs. ${balance.toLocaleString("en-IN")}`,
    true,
    balance > 0 ? [200, 60, 60] : [16, 150, 90],
  );

  // ---------- Status badge ----------
  y = boxTop + boxHeight + 30;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  const statusColor =
    status === "PAID"
      ? [16, 150, 90]
      : status === "PARTIALLY PAID"
        ? [200, 140, 20]
        : [200, 60, 60];
  doc.setTextColor(...statusColor);
  doc.text(`Status: ${status}`, marginX, y);

  // ---------- Footer ----------
  const footerY = doc.internal.pageSize.getHeight() - 90;
  doc.setDrawColor(230, 230, 230);
  doc.line(marginX, footerY, pageWidth - marginX, footerY);

  doc.setFont("helvetica", "italic");
  doc.setFontSize(9);
  doc.setTextColor(140, 140, 140);
  doc.text(
    "This is a computer-generated receipt and does not require a signature.",
    marginX,
    footerY + 20,
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(
    `Generated on ${new Date().toLocaleString("en-IN")}`,
    marginX,
    footerY + 36,
  );

  doc.text("Authorized Signatory", pageWidth - marginX, footerY + 36, {
    align: "right",
  });

  // ---------- Save ----------
  const safeName = String(studentName).replace(/\s+/g, "_");
  doc.save(`Receipt_${safeName}_Sem${semester}_${finalReceiptNo}.pdf`);
};
