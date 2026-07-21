# NeuroNest — AI-Powered Student Wellness & Productivity Management System

A MERN-stack student productivity platform. **Sprint 1 (authentication & profile) and Sprint 2 (tasks, goals,
notifications, Google Classroom sync) are fully functional end-to-end.** Sprint 3 (AI wellness tools) and Sprint 4
(Pomodoro, analytics, admin, reports) are complete on the frontend — every page, chart, and form is built — but
every action resolves to a "Coming Soon" state instead of a real backend call, exactly as scoped.

## Tech stack

**Frontend** — React 19, Vite, TypeScript, Tailwind CSS v4, shadcn/ui-style components (Radix primitives),
Framer Motion, React Router v7, TanStack Query, Zustand, React Hook Form + Zod, Recharts, Lucide, react-hot-toast.

**Backend** — Node.js, Express, MongoDB Atlas + Mongoose, JWT (access + rotating refresh tokens), bcrypt, Passport
Google OAuth2, `googleapis` (Classroom API), Nodemailer, Multer + Cloudinary, express-validator, helmet, cors,
morgan, express-rate-limit, node-cron.

**Architecture** — Strict MVC on the backend (`config/ models/ controllers/ routes/ middleware/ services/
validators/ jobs/ utils/`). Feature-based folders on the frontend (`features/<domain>/{api,hooks}`), shared
`components/ui` primitives, `layouts/`, `pages/`, `store/` (Zustand).

## Project structure

```
FYP/
├── client/           React + Vite frontend
├── server/           Express + MongoDB backend
└── package.json       root npm workspaces (client, server)
```

## Getting started

### 1. Prerequisites

- Node.js 20+
- A MongoDB Atlas cluster (free tier is fine) — required, the API will not boot without it
- Optional, for full functionality: Google Cloud OAuth credentials, a Cloudinary account, an SMTP provider

### 2. Install dependencies

```bash
npm install --workspaces
```

### 3. Configure environment variables

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Fill in `server/.env`:

| Variable | Required | Notes |
|---|---|---|
| `MONGODB_URI` | **Yes** | MongoDB Atlas connection string. The server refuses to boot without a real value. |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | **Yes** | Long random strings. Generate with `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`. |
| `TOKEN_ENCRYPTION_KEY` | **Yes** | 64 hex chars, used to encrypt Google Classroom tokens at rest. Generate with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional | Enables Google Sign-In **and** Google Classroom sync (same OAuth client, incremental scopes). Without these, the app runs fine — Google buttons and the Classroom page show a clear "not configured" state instead of breaking. |
| `CLOUDINARY_*` | Optional | Enables avatar uploads. Without these, the app runs fine — the avatar upload button shows a clear error instead of breaking. |
| `SMTP_*` | Optional | Enables real emails for verification/password reset. Without these, emails are logged to the server console instead — fully testable without a real inbox. |

`client/.env` just needs `VITE_API_URL` pointing at the backend (defaults to `http://localhost:5000/api`).

#### Setting up Google OAuth + Classroom (optional)

1. Create a project at [console.cloud.google.com](https://console.cloud.google.com).
2. Enable the **Google Classroom API**.
3. Create an OAuth 2.0 Client ID (Web application).
4. Add authorized redirect URIs:
   - `http://localhost:5000/api/auth/google/callback` (login)
   - `http://localhost:5000/api/classroom/callback` (Classroom sync)
5. Copy the client ID/secret into `server/.env`. No code or restart-order changes are needed — the app detects
   the credentials at request time via `GET /api/config/integrations`.

### 4. Run

```bash
npm run dev:server   # http://localhost:5000
npm run dev:client   # http://localhost:5173
```

### 5. Build for production

```bash
npm run build:client
```

## Sprint status

| Area | Status |
|---|---|
| Auth (register/login/logout, email verification, password reset, Google OAuth, sessions) | ✅ Functional |
| Profile (edit, avatar upload via Cloudinary) | ✅ Functional |
| Tasks (CRUD, priority, deadlines, filters, search) | ✅ Functional |
| Calendar view | ✅ Functional |
| Goals (CRUD, milestones, progress) | ✅ Functional |
| Notifications | ✅ Functional |
| Google Classroom (connect, import courses/assignments, auto + manual sync, disconnect) | ✅ Functional |
| AI Study Planner, Mood/Stress Tracker, AI Wellness, AI Chatbot, Study Recommendations | 🚧 UI complete, "Coming Soon" |
| Pomodoro, Analytics, Weekly Reports, Admin Panel, Feedback | 🚧 UI complete, "Coming Soon" |

## Security notes

- Passwords hashed with bcrypt (cost factor 12); JWT access tokens are short-lived, refresh tokens are rotated
  and stored hashed in the `sessions` collection so any session can be revoked.
- Google Classroom OAuth tokens are encrypted at rest (AES-256-GCM) before being stored.
- `helmet`, `cors` (credentialed, origin-locked to `CLIENT_URL`), and `express-rate-limit` (stricter on auth
  routes) are applied globally.
- One residual `npm audit` finding (`uuid` <11.1.1 via a transitive `googleapis` → `gaxios` dependency, moderate
  severity) has no available non-breaking fix upstream at time of writing; the vulnerable code path (buffer
  bounds on a UUID `buf` argument) is never exercised by this codebase.
