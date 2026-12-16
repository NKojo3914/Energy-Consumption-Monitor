// Base URL of the Express backend API, e.g. https://your-api.onrender.com/api.
// Set NEXT_PUBLIC_BACKEND_URL in .env.local (development) or in Vercel's settings.
export const BACKEND_URL = (process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000/api").replace(/\/$/, "")
