import nodemailer from "nodemailer";

export function canSendResetCode() {
  return Boolean(process.env.SMTP_HOST) || process.env.NODE_ENV !== "production";
}

export async function sendResetCode(email, code) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM } =
    process.env;

  if (!SMTP_HOST) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SMTP is not configured");
    }
    // Local development only: no email server needed.
    console.log(`[DEV] Password reset code for ${email}: ${code}`);
    return;
  }

  const port = Number(SMTP_PORT) || 587;
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASSWORD } : undefined,
  });

  await transporter.sendMail({
    from: SMTP_FROM || SMTP_USER,
    to: email,
    subject: "Your password reset code",
    text: `Your password reset code is ${code}. It expires in 10 minutes.\n\nIf you did not ask for this, you can ignore this email.`,
  });
}
