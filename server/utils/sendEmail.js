// server/utils/sendEmail.js
const nodemailer = require("nodemailer");

const {
  MAIL_HOST,
  MAIL_PORT,
  MAIL_USER,
  MAIL_PASS,
  MAIL_SECURE
} = process.env;

// graceful fallback (to avoid crashes caused by empty environment variables)
const transporter = nodemailer.createTransport({
  host: MAIL_HOST || "smtp.mailtrap.io",
  port: Number(MAIL_PORT || 2525),
  secure: MAIL_SECURE === "true",
  auth: MAIL_USER && MAIL_PASS ? {
    user: MAIL_USER,
    pass: MAIL_PASS
  } : undefined   // Using undefined allows for SMTP without auth
});

async function sendResetEmail(to, resetLink) {
  const mailOptions = {
    from: `"InternShipPro" <no-reply@internshippro.test>`,
    to,
    subject: "InternShipPro — Password Reset",
    text: `Reset your password (valid 1 hour): ${resetLink}`,
    html: `<p>Reset your password (valid 1 hour):</p><p><a href="${resetLink}">${resetLink}</a></p>`
  };

  return transporter.sendMail(mailOptions);
}

module.exports = { sendResetEmail };
