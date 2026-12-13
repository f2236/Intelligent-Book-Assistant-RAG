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

Open two PowerShell terminals in the project root (the folder containing this `package.json`):

```bash
npm run dev:server
npm run dev:client
```

Open the client URL Vite prints (normally `http://localhost:5174`). Check the backend at
`http://localhost:5000/api/health`; it should return `NeuroNest API is healthy`. Keep the backend terminal open
so you can see database connection errors and, when SMTP is not configured, development verification codes.

## Running NeuroNest on a different computer

Each computer needs its own local environment files and must be allowed to connect to Atlas. Do not send your
`server/.env`, commit it, or paste database/API secrets into chat. Share credentials through a secure password
manager, or create separate credentials for your friend.

### 1. Install and create local environment files (Windows PowerShell)

From the project root:

```powershell
node --version
npm install
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

Use Node.js 20 or later. Open `server/.env` in an editor and set the required values. The client template can
usually stay as-is. If the browser is opened at `http://127.0.0.1:5174`, set `CLIENT_URL` in `server/.env` to
that exact origin; if opened at `http://localhost:5174`, use that exact origin instead. The browser origin and
`CLIENT_URL` must match.

### 2. Allow the friend’s computer in MongoDB Atlas

The Atlas cluster can be healthy while a new computer is blocked. In Atlas, open the same project, then go to
**Security → Network Access → Add IP Address → Add Current IP Address**. Add your friend’s current public IP
and wait until the entry is active. Home/office IPs can change, so this step may need repeating after a network
change. Avoid `0.0.0.0/0` for normal use because it allows connection attempts from any IP.

Also go to **Security → Database Access** and create or select a **database user**. This is separate from the
friend’s MongoDB Atlas website login. Give the user read/write access to the `neuronest` database, then put the
Atlas **Drivers** connection string in `MONGODB_URI` in `server/.env`, replacing its username, password, and
cluster host. Preserve the `mongodb+srv://` prefix and options. If the password contains characters such as
`@`, `:`, `/`, `?`, or `#`, URL-encode the password before placing it in the URI. Do not include angle-bracket
placeholders literally.

Generate new local secrets instead of copying yours:

```powershell
node -e "console.log(require('node:crypto').randomBytes(64).toString('hex'))"
node -e "console.log(require('node:crypto').randomBytes(64).toString('hex'))"
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Use the outputs for `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, and `TOKEN_ENCRYPTION_KEY`, respectively.
Google OAuth, Classroom, Groq, email, Cloudinary, and YouTube keys are optional integrations; add the friend’s
own credentials if those integrations are needed. Never put provider secrets in `client/.env`.

### 3. Start and confirm the backend

In terminal one, from the project root:

```powershell
npm run dev:server
```

Wait for a log like `[MongoDB] Connected: .../neuronest` and `NeuroNest API listening on port 5000`. In a
second terminal, check the health route:

```powershell
Invoke-RestMethod http://localhost:5000/api/health
```

Then start the client in terminal two (or a third terminal if checking health in a separate one):

```powershell
npm run dev:client
```

Open the URL Vite prints. If port 5174 is already in use, close the old dev server using that port or change
`server.port` in `client/vite.config.ts` and update `CLIENT_URL` in `server/.env` to the new browser origin.

### 4. Atlas connection troubleshooting

- **`querySrv ECONNREFUSED`, `queryTxt`, or `ENOTFOUND`:** the computer/network cannot resolve Atlas SRV/TXT
  records. First confirm the cluster host copied from Atlas is correct and try another network. The app has an
  optional DNS-over-HTTPS fallback; set `DNS_OVER_HTTPS=true` in `server/.env` only if that network allows
  HTTPS requests to `1.1.1.1:443`. If that address is blocked, remove the setting (or set it to `false`) and,
  when needed, set `DNS_SERVERS=8.8.8.8,1.1.1.1` to use public DNS over the network’s normal DNS service.
  Restart the backend after changing `.env`.
- **`connect EACCES 1.1.1.1:443`:** the network/firewall is blocking the DNS-over-HTTPS fallback. Disable that
  fallback as described above, or try a network that permits it. Changing the Windows adapter DNS settings
  does not change Atlas’s IP allowlist.
- **`IP ... is not allowed` / server-selection timeout:** add the friend’s current public IP in Atlas Network
  Access and wait for it to become active. Confirm the Atlas cluster is running.
- **`Authentication failed`:** verify the Database Access username/password, URL-encode special password
  characters, and confirm the URI points to the intended cluster. Reset the database user password if needed.
- **`MONGODB_URI is not set` / placeholder error:** edit `server/.env`, not `.env.example`, and restart the
  backend. Ensure the URI has no literal `<username>`, `<password>`, or `<cluster>` placeholders.
- **`EADDRINUSE` on port 5000:** another backend already uses that port. Stop that backend, or change `PORT`
  in `server/.env` and update `VITE_API_URL` in `client/.env` to the matching API URL.

If credentials from an earlier setup were shared publicly, rotate the database password and affected API/OAuth
secrets before giving the project to someone else.

### 5. Build for production

```bash
npm run build:client
```

## Deploy the full app to one Vercel URL

The repository includes `vercel.json` for a Vercel Services deployment: Vite serves the frontend, Express serves
`/api/*`, and both appear under the same public URL. The browser uses the relative `/api` URL in
`client/.env.production`, so deployed requests stay on the same origin. Vercel Services is currently a beta
feature; if the Vercel project setup does not offer Services, deploy the frontend and backend as two Vercel
projects instead. See [Vercel Services](https://vercel.com/docs/services) and [the service configuration
reference](https://vercel.com/docs/services/config-reference).

### Before deploying

1. Push this project to a private GitHub repository and import the repository into Vercel. Keep the Vercel
   project root at the repository root (the folder containing this `vercel.json`), not `client/` or `server/`.
2. In Atlas, create a production database user with read/write access only to `neuronest`, and use a strong,
   unique password. Put its connection string in Vercel Project Settings → Environment Variables as
   `MONGODB_URI`.
3. Allow Vercel to reach Atlas. Vercel’s normal serverless outbound IPs are dynamic. Vercel Static IPs are a
   Pro/Enterprise option; if using them, add the assigned addresses to the Atlas IP access list. Without static
   egress, Atlas needs a broad IP entry such as `0.0.0.0/0`; MongoDB warns that this allows connection attempts
   from anywhere, so only use it with a unique strong database password and a narrowly scoped database user.
   See [Vercel outbound IP options](https://vercel.com/kb/guide/how-to-allowlist-deployment-ip-address) and
   [Atlas IP access lists](https://www.mongodb.com/docs/atlas/security/ip-access-list/).
4. In Vercel Environment Variables, add at least `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`,
   `TOKEN_ENCRYPTION_KEY`, `CLIENT_URL`, `SERVER_URL`, `NODE_ENV=production`, and `CRON_SECRET`. Generate new
   secrets for JWT and token encryption; never reuse development values. Set `CLIENT_URL` and `SERVER_URL` to
   the final HTTPS deployment URL, for example `https://your-project.vercel.app`.
5. For Google login/Classroom, configure `GOOGLE_LOGIN_CALLBACK_URL` as
   `https://your-project.vercel.app/api/auth/google/callback` and `GOOGLE_CLASSROOM_CALLBACK_URL` as
   `https://your-project.vercel.app/api/classroom/callback`. Add those exact redirect URLs and the HTTPS site
   origin to the OAuth client in Google Cloud Console, then add the client ID and secret to Vercel.
6. Set `GROQ_API_KEY` for AI chat/recommendations, `YOUTUBE_API_KEY` for curated video cards, and SMTP values
   (`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`) for account verification
   and password reset emails. Without SMTP, the app writes verification links to function logs, which users of
   the hosted site cannot conveniently access. Cloudinary settings are optional for avatar uploads.
7. Deploy the production branch. In Vercel, check the build logs, then open `https://your-project.vercel.app`
   and `https://your-project.vercel.app/api/health`. The health endpoint should return JSON with
   `NeuroNest API is healthy` after the database connection succeeds.

Vercel runs the Express app as a serverless service, not as the always-on `server/server.js` process. The two
scheduled endpoints configured in `vercel.json` run the daily Classroom sync/token cleanup/due reminders and
the Monday weekly reports. Set `CRON_SECRET` in Vercel so Vercel Cron can authorize these routes. On Vercel’s
Hobby plan, cron schedules are limited to once per day; the daily Classroom sync therefore replaces the local
30-minute schedule. See [Vercel Cron limits](https://vercel.com/docs/cron-jobs/usage-and-pricing). Local
development still uses the normal `npm run dev:server` and `npm run dev:client` commands above.

The deployment config and source build can be checked locally with:

```powershell
Get-Content vercel.json | ConvertFrom-Json | Out-Null
npm run build:client
```

If the project has no usable Git remote or the Vercel account is not linked, the final account connection and
production deployment must be completed from the Vercel dashboard or Vercel CLI after the environment values
are entered. Do not commit `.env` files or paste production secrets into chat.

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
