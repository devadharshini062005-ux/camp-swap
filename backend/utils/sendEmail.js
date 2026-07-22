import nodemailer from "nodemailer";

// Uses any SMTP provider -- Gmail with an "app password" works fine for a student
// project. Set SMTP_HOST/PORT/USER/PASS in .env. If they're not set, we log to the
// console instead of sending, so the app still runs during local dev without real email.
function getTransporter() {
  if (!process.env.SMTP_HOST) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

export async function sendEmail({ to, subject, html }) {
  const transporter = getTransporter();

  if (!transporter) {
    console.log(`[email not configured] Would send to ${to}: "${subject}"`);
    console.log(html.replace(/<[^>]+>/g, " ").trim());
    return;
  }

  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"CampusSwap" <no-reply@campusswap.app>`,
    to,
    subject,
    html,
  });
}
