
import dotenv from "dotenv";
import { Resend } from "resend";
dotenv.config();

const resend = new Resend(process.env.RESEND_API_KEY);

export const sendOtpMail = async (email, otp) => {
  try {
    const { data, error } = await resend.emails.send({
      from: "noreply@vinaydev.online",
      to: [email],
      subject: "Password Reset OTP",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <p>Your OTP is:</p>
          <h1 style="color:#2563eb; letter-spacing:4px;">${otp}</h1>
          <p>Valid for 10 minutes.</p>
        </div>
      `,
    });

    if (error) {
      console.error("RESEND MAIL ERROR:", error);
      throw new Error(error.message || "Failed to send email");
    }

    return data;
  } catch (error) {
    console.error("MAIL ERROR:", error);
    throw error;
  }
};