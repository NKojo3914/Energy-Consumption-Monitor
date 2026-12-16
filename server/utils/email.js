const nodemailer = require('nodemailer');
const { FRONTEND_URL, SMTP_CONFIGURED } = require('../config');

// Without SMTP settings, emails aren't sent; the link is logged instead so
// accounts still work (check the server logs for verify/reset links).
const transporter = SMTP_CONFIGURED
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 587,
      secure: process.env.SMTP_PORT === '465',
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    })
  : null;

async function send(to, subject, heading, text, url) {
  if (!transporter) {
    console.warn(`[email not configured] ${subject} for ${to}: ${url}`);
    return;
  }
  await transporter.sendMail({
    from: process.env.SMTP_FROM || 'noreply@example.com',
    to,
    subject,
    html: `<h2>${heading}</h2><p>${text}</p><a href="${url}">${url}</a>`,
  });
}

function sendVerificationEmail(to, verifyToken) {
  const url = `${FRONTEND_URL}/verify-email?token=${verifyToken}`;
  return send(to, 'Verify your email address', 'Verify your email', 'Click the link below to verify your email address:', url);
}

function sendPasswordResetEmail(to, resetToken) {
  const url = `${FRONTEND_URL}/reset-password?token=${resetToken}`;
  return send(to, 'Reset your password', 'Reset your password', 'Click the link below to choose a new password. It expires in 1 hour.', url);
}

module.exports = { sendVerificationEmail, sendPasswordResetEmail };
