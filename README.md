# Mirror AI

**See Yourself Through Every Perspective.**

Mirror AI is a full-stack communication coaching web application. Users record or upload a speech, select a communication context (such as an interview or pitch) and up to four AI evaluation personas, and receive structured feedback, scores, and transcript analysis.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, React Router 6, Recharts, Lucide React, CSS Modules + design tokens
- **Backend:** Node.js, Express 4, TypeScript, JWT authentication, bcrypt, Zod, Multer, Nodemailer
- **Database:** SQLite (`backend/prisma/dev.db`) managed with Prisma ORM 5
- **AI & Services (configured via env):** Anthropic SDK (`@anthropic-ai/sdk`), OpenAI SDK (`openai`)

---

## Project Structure

```text
.
├── backend/                  # Express + TypeScript API & Prisma SQLite DB
│   ├── prisma/
│   │   ├── schema.prisma     # SQLite Prisma schema (19 models)
│   │   ├── migrations/       # Database migrations
│   │   └── dev.db            # Local SQLite database
│   ├── src/
│   │   ├── db/seed.ts        # Catalog & demo seed script (plans, contexts, personas, goals)
│   │   ├── lib/prisma.ts     # Prisma client instance
│   │   ├── middleware/       # JWT auth, error handler, rate limiter
│   │   ├── routes/           # /api/auth, /api/sessions, /api/progress, /api/users
│   │   └── index.ts          # Express server entry point (port 3001)
│   └── .env.example          # Backend environment variable template
├── frontend/                 # React + Vite SPA
│   ├── src/
│   │   ├── components/       # Atomic design: atoms, molecules, organisms
│   │   ├── contexts/         # AuthContext, DemoDataContext, ThemeContext
│   │   ├── design-system/    # CSS tokens and global styles
│   │   ├── lib/              # Typed API client and app constants
│   │   ├── screens/          # Splash, Auth, GoalPicker, Home, Record, Upload,
│   │   │                     # ContextPersonaPicker, Processing, Report,
│   │   │                     # History, Progress, Settings, Paywall
│   │   ├── App.tsx           # Root providers + Router
│   │   └── router.tsx        # Route definitions and auth/guest guards
│   └── .env.example          # Frontend environment variable template
├── shared/
│   └── types.ts              # Shared TypeScript interfaces
├── package.json              # Root scripts using concurrently
└── powershell.cmd            # Helper to run PowerShell with ExecutionPolicy Bypass
```

---

## Getting Started

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**

### 1. Install Dependencies
If `node_modules` are not already installed in root, `frontend`, and `backend`:
```bash
npm run install:all
```

### 2. Environment Variables
- **Backend:** Copy `backend/.env.example` to `backend/.env` and configure your values (`DATABASE_URL`, `PORT`, `JWT_SECRET`, and optional AI/SMTP/storage keys). For local SQLite development, `DATABASE_URL="file:./dev.db"` is used.
- **Frontend (optional):** Copy `frontend/.env.example` to `frontend/.env.local` if you want to override `VITE_API_URL` (defaults to `http://localhost:3001/api`).

### 3. Database Setup (if starting fresh)
```bash
npm run db:migrate
npm run db:seed
```

### 4. Run the Application
Start both the frontend and backend concurrently from the project root:
```bash
npm run dev
```

- **Frontend:** [http://localhost:5173](http://localhost:5173)
- **Backend API:** [http://localhost:3001](http://localhost:3001) (health check at `GET /health`)

> **Windows PowerShell note:** If PowerShell blocks `npm` with an execution policy error (`npm.ps1 cannot be loaded`), run `npm.cmd run dev`, use Command Prompt (`cmd`), or run `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`.

---

## Available Scripts

### Root (`package.json`)
| Command | Description |
|---|---|
| `npm run dev` | Run frontend and backend together via `concurrently` |
| `npm run dev:frontend` | Run Vite dev server only |
| `npm run dev:backend` | Run Express dev server (`nodemon` + `ts-node`) only |
| `npm run install:all` | Install dependencies in root, `frontend`, and `backend` |
| `npm run db:migrate` | Run `prisma migrate dev` in `backend` |
| `npm run db:seed` | Seed plans, contexts, personas, and goals via `tsx src/db/seed.ts` |
| `npm run db:studio` | Open Prisma Studio for the SQLite database |

### Backend (`backend/package.json`)
- `npm run build` — Compile TypeScript (`tsc`) to `backend/dist`
- `npm start` — Run compiled `dist/index.js`
- `npm run db:generate` — Generate Prisma client

### Frontend (`frontend/package.json`)
- `npm run build` — Typecheck (`tsc -b`) and build with Vite
- `npm run lint` — Run `oxlint`
- `npm run preview` — Preview production build

---

## API Overview

Base URL: `http://localhost:3001`

| Endpoint Group | Routes | Auth Required |
|---|---|---|
| Health | `GET /health` | No |
| Auth (`/api/auth`) | `POST /signup`, `POST /login`, `POST /forgot-password`, `POST /reset-password` | No |
| Sessions (`/api/sessions`) | `POST /`, `GET /`, `GET /:id` | Yes (JWT) |
| Progress (`/api/progress`) | `GET /`, `GET /milestones` *(stub)* | Yes (JWT) |
| Users (`/api/users`) | `GET /me`, plus profile/goals/notifications/delete/subscribe *(stubs)* | Yes (JWT) |

---

## Current Project Notes
- **Frontend:** Runs in development mode via `npm run dev` (`vite`). Note that `npm run build` (`tsc -b`) currently reports TypeScript errors in several frontend components (e.g., unused `React` imports, `verbatimModuleSyntax` type-only import errors, and missing imports in `SessionCard/index.tsx`).
- **Backend:** Auth (`signup`, `login`, `forgot-password`, `reset-password`), `GET /api/users/me`, and session routes (`POST /`, `GET /`, `GET /:id`) are implemented; progress and remaining user routes are currently stubs.
