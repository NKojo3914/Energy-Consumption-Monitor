// Settings shared across the backend, read from environment variables.
const isProduction = process.env.NODE_ENV === 'production';

const JWT_SECRET = process.env.JWT_SECRET || (isProduction ? null : 'dev-only-insecure-secret');
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET must be set in production');
}

// Public URL of the frontend, used in email links. FRONTEND_URL may hold several
// comma-separated origins (e.g. production + preview); the first is used for links.
const FRONTEND_ORIGINS = (process.env.FRONTEND_URL || 'http://localhost:3000')
  .split(',')
  .map((url) => url.trim().replace(/\/$/, ''))
  .filter(Boolean);

module.exports = {
  isProduction,
  JWT_SECRET,
  FRONTEND_ORIGINS,
  FRONTEND_URL: FRONTEND_ORIGINS[0],
  SMTP_CONFIGURED: Boolean(process.env.SMTP_HOST),
};
