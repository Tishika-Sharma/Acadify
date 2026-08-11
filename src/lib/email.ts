import nodemailer from "nodemailer";

export async function sendOTPEmail(toEmail: string, otp: string) {
  const smtpUser = process.env.SMTP_USER || "acadify27@gmail.com";
  const smtpPass = process.env.SMTP_PASS;

  if (smtpPass && smtpPass.trim() !== "") {
    try {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      await transporter.sendMail({
        from: `"Acadify" <${smtpUser}>`,
        to: toEmail,
        subject: `Your Acadify Security Code: ${otp}`,
        html: `
          <div style="font-family: Arial, sans-serif; background-color: #070708; color: #ffffff; padding: 32px; border-radius: 16px; max-width: 500px; margin: 0 auto; border: 1px solid rgba(255, 255, 255, 0.1);">
            <div style="margin-bottom: 20px;">
              <h2 style="color: #a78bfa; margin: 0; font-size: 22px; font-weight: 800;">Acadify Security Verification</h2>
            </div>
            <p style="color: #cbd5e1; font-size: 14px; line-height: 1.6;">Hello! Use the 6-digit verification code below to complete your authentication:</p>
            <div style="background-color: #1e1b4b; border: 1px solid #6d28d9; font-size: 34px; font-weight: bold; letter-spacing: 10px; color: #c4b5fd; text-align: center; padding: 20px; border-radius: 12px; margin: 24px 0;">
              ${otp}
            </div>
            <p style="color: #94a3b8; font-size: 12px; margin-bottom: 0;">This code is valid for 10 minutes. For security, do not share this code with anyone.</p>
          </div>
        `,
      });
      console.log(`[Acadify Email] Real OTP email sent successfully from ${smtpUser} to ${toEmail}`);
      return { sent: true, method: "smtp" };
    } catch (err) {
      console.error("[Acadify Email] Error sending SMTP email via Gmail:", err);
    }
  }

  // Fallback server log if SMTP_PASS app password is not configured yet in .env.local
  console.log(`\n=================================================`);
  console.log(`✉️ [SERVER LOG ONLY] OTP for ${toEmail}: ${otp}`);
  console.log(`ℹ️ Add your Gmail App Password to SMTP_PASS in .env.local for real inbox delivery.`);
  console.log(`=================================================\n`);
  return { sent: true, method: "dev_log" };
}
