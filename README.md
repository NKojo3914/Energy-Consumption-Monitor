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
| Backend (`server/`) | Node.js, Express, Prisma, PostgreSQL, JWT auth, Nodemailer |

## Getting started

### Prerequisites

- Node.js 18 or newer
- npm
- PostgreSQL (locally: `brew install postgresql@16 && brew services start postgresql@16`, then `createdb energy_monitor`)

### 1. Backend

```bash
cd server
npm install
cp .env.example .env        # then edit the values
npx prisma migrate dev      # creates the tables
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
| `DATABASE_URL` | Postgres connection string, e.g. `postgresql://postgres:postgres@localhost:5432/energy_monitor` |
| `PORT` | API port (default `4000`) |
| `JWT_SECRET` | Secret used to sign login tokens. Required in production |
| `FRONTEND_URL` | Frontend URL(s), comma-separated. Used for CORS and email links |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Optional mail server. Without `SMTP_HOST`, verify/reset links are written to the server log |

**`.env.local`** (frontend)

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_BACKEND_URL` | Backend API root, e.g. `http://localhost:4000/api` |
| `NEXTAUTH_URL` | URL of the frontend, e.g. `http://localhost:3000` |
| `NEXTAUTH_SECRET` | Secret for NextAuth sessions |

## Deploying (Vercel + Render)

**1. Backend and database on Render**

1. In Render, choose **New > Blueprint** and select this repository. `render.yaml` creates the `energy-monitor-api` web service and the `energy-monitor-db` Postgres database, and generates `JWT_SECRET`.
2. When asked, leave `FRONTEND_URL` empty for now.
3. After the deploy, note the service URL, e.g. `https://energy-monitor-api.onrender.com`.

**2. Frontend on Vercel**

1. In Vercel, **Add New > Project** and import this repository (framework: Next.js, root directory: the repo root).
2. Set these environment variables:
   - `NEXT_PUBLIC_BACKEND_URL` = `https://<your-render-service>.onrender.com/api`
   - `NEXTAUTH_URL` = your Vercel URL, e.g. `https://energy-monitor.vercel.app`
   - `NEXTAUTH_SECRET` = output of `openssl rand -hex 32`
3. Deploy, and note the URL.

**3. Connect them**

In Render, set `FRONTEND_URL` on `energy-monitor-api` to your Vercel URL and save (it redeploys).

Notes: Render's free web service sleeps when idle, so the first request after a while is slow. Check Render's current limits on free Postgres databases, which have expired after a fixed period in the past.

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
render.yaml     Render deploy blueprint (API + database)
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
