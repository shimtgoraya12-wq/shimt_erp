import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const NOTIFY_EMAIL = "vinaydadwal980@gmail.com";

const formatCurrency = (value) => `₹${Number(value).toLocaleString("en-IN")}`;

/**
 * Fires a "payment received" notification email. Failures here are logged
 * but never thrown — a failed email must never block or roll back the
 * actual payment, which has already been recorded before this is called.
 */
export const sendPaymentReceivedEmail = async ({
  studentName,
  studentEmail,
  loginId,
  course,
  semester,
  amountPaid,
  totalAmount,
  paidAmount,
  method,
}) => {
  try {
    const balance = totalAmount - paidAmount;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #171717;">
        <h2 style="color: #0038a8; margin-bottom: 4px;">Fee Payment Received</h2>
        <p style="color: #737373; margin-top: 0;">A new fee payment has been recorded.</p>

        <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
          <tr>
            <td style="padding: 8px 0; color: #737373;">Student</td>
            <td style="padding: 8px 0; font-weight: 600; text-align: right;">${studentName}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #737373;">Login ID</td>
            <td style="padding: 8px 0; font-weight: 600; text-align: right;">${loginId}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #737373;">Email</td>
            <td style="padding: 8px 0; font-weight: 600; text-align: right;">${studentEmail ?? "—"}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #737373;">Course / Semester</td>
            <td style="padding: 8px 0; font-weight: 600; text-align: right;">${course} · Sem ${semester}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #737373;">Payment Method</td>
            <td style="padding: 8px 0; font-weight: 600; text-align: right; text-transform: capitalize;">${method}</td>
          </tr>
          <tr>
            <td colspan="2" style="border-top: 1px solid #e5e5e5; padding-top: 12px;"></td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #737373;">Amount Paid Now</td>
            <td style="padding: 8px 0; font-weight: 700; text-align: right; color: #059669;">${formatCurrency(amountPaid)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #737373;">Total Fee</td>
            <td style="padding: 8px 0; font-weight: 600; text-align: right;">${formatCurrency(totalAmount)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #737373;">Total Paid So Far</td>
            <td style="padding: 8px 0; font-weight: 600; text-align: right;">${formatCurrency(paidAmount)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #737373;">Balance Remaining</td>
            <td style="padding: 8px 0; font-weight: 700; text-align: right; color: ${balance > 0 ? "#dc2626" : "#059669"};">
              ${formatCurrency(balance)}
            </td>
          </tr>
        </table>

        <p style="color: #a3a3a3; font-size: 12px; margin-top: 24px;">
          This is an automated notification from the College ERP system.
        </p>
      </div>
    `;

    await resend.emails.send({
      from: "noreply@vinaydev.online",
      to: NOTIFY_EMAIL,
      subject: `Fee Payment Received — ${studentName} (₹${amountPaid})`,
      html,
    });
  } catch (error) {
    console.error("Failed to send payment email:", error);
  }
};
