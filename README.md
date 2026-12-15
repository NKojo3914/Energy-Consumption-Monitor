# Energy Consumption Monitor

A web dashboard for tracking household or building energy use: devices, readings, goals, efficiency and reports.

## Features

- **Dashboard**: live overview of consumption across your devices
- **Device management**: add, edit and remove devices (stored in the backend)
- **Readings & analytics**: history and charts of energy usage
- **Goals & efficiency**: set consumption targets and track progress
- **Alerts & reports**: flag unusual usage and summarise it
- **Accounts**: register, log in, email verification and password reset

## Tech stack

| Part | Stack |
|------|-------|
| Frontend (repo root) | Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Recharts, NextAuth |
| Backend (`server/`) | Node.js, Express, Prisma, SQLite, JWT auth, Nodemailer |

## Getting started

### Prerequisites

- Node.js 18 or newer
- npm

### 1. Backend

```bash
cd server
npm install
cp .env.example .env        # then edit the values
npx prisma migrate dev      # creates the SQLite database
npm run dev                 # http://localhost:4000
```

### 2. Frontend

In a second terminal, from the repo root:

```bash
npm install
cp .env.example .env.local  # then edit the values
npm run dev                 # http://localhost:3000
```

## Environment variables

**`server/.env`**

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | SQLite file, e.g. `file:./dev.db` |
| `PORT` | API port (default `4000`) |
| `JWT_SECRET` | Secret used to sign auth tokens. **Set this**: the fallback is insecure |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Mail server for verification and reset emails |

**`.env.local`** (frontend)

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_BACKEND_URL` | Base URL of the backend API, e.g. `http://localhost:4000/api` |
| `NEXTAUTH_SECRET` | Secret for NextAuth sessions |
| `NEXTAUTH_URL` | URL of the frontend, e.g. `http://localhost:3000` |
| `JWT_SECRET` | Must match the backend's `JWT_SECRET` |

## Project structure

```
app/            Next.js pages and API routes (dashboard, devices, goals, ...)
components/     UI components (shadcn/ui in components/ui)
hooks/, lib/    API client, auth and helper hooks
types/          Shared TypeScript types
server/         Express API
  routes/       auth, user, devices, readings, goals
  middleware/   JWT auth middleware
  prisma/       Schema and migrations
```

## Scripts

| Where | Command | What it does |
|-------|---------|--------------|
| root | `npm run dev` | Start the frontend in development |
| root | `npm run build` / `npm start` | Production build and serve |
| root | `npm run lint` | Lint the frontend |
| `server/` | `npm run dev` | Start the API with auto-reload |
| `server/` | `npx prisma studio` | Browse the database |

## License

MIT
