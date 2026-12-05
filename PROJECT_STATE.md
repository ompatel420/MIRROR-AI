# Mirror AI — PROJECT STATE (Living Build Ledger)

> MANDATORY: Any AI model working on this project — Claude, Gemini, or otherwise —
> must read this file completely before writing, editing, or deleting anything.
> This file must be updated before ending any working session, no exceptions.
> Do not summarize or skip sections when reading. Do not skip updating a section
> because "nothing changed there" — write "No change this session" explicitly
> so the next reader knows it was checked, not skipped.

---

## 0. Session Header

| Field | Value |
|---|---|
| Current date/time | 2026-08-01 |
| Model working this session | Gemini 2.5 Pro (Antigravity) |
| Resuming from session # | 1 (Phase 0 → Phase 1 start) |
| Task(s) picked up from Task Queue (§6) | Phase 1 — Project Structure |

---

## 1. Current Phase & Milestone Status

| Phase | Name | Status | Last touched by | Notes |
|---|---|---|---|---|
| 0 | Pre-Code Analysis | Done — Owner approved | Gemini, session 1 | Report + Decisions logged |
| 1 | Project Structure | Done — Owner approved | Gemini, session 1 | All files created |
| 2 | Routing | Done — Owner approved | Gemini, session 1 | Auth context, TabBar, Router, Placeholder screens created |
| 3 | Reusable Components | Done — Owner approved | Gemini, session 2 | All Atoms & Molecules built |
| 4 | Design System | Done — Owner approved | Gemini, session 2 | Tokens wired to all components |
| 5 | Database | Done — Owner approved | Gemini, session 2 | Converted to SQLite, migrated, seeded |
| 6 | Authentication | Done — Owner approved | Gemini, session 2 | UI and endpoints (JWT+bcrypt) |
| 7 | Recording System | Not started | | |
| 8 | AI Processing | Not started | | |
| 9 | Persona Engine | Not started | | |
| 10 | Reports | Not started | | |
| 11 | History | Not started | | |
| 12 | Progress | Not started | | |
| 13 | Settings | Not started | | |
| 14 | Final Polish | Not started | | |

---

## 2. File-by-File Build Ledger

| File path | Purpose | Implements | Created/last modified by | Status |
|---|---|---|---|---|
| `DECISIONS.md` | All 13 owner-approved decisions | Continuity Protocol §2.3 | Gemini, session 1 | Stable |
| `PROJECT_STATE.md` | Living build ledger | Continuity Protocol §2.1 | Gemini, session 1 | Stable |
| `.gitignore` | Source control exclusions | — | Gemini, session 1 | Stable |
| `package.json` (root) | Root dev scripts (concurrently) | — | Gemini, session 1 | Stable |
| `shared/types.ts` | All shared TypeScript interfaces | Build Map §16 + DECISIONS.md D-04,D-05,D-06,D-07,D-10 | Gemini, session 1 | Stable |
| `frontend/src/main.tsx` | React entry point | Build Map §9 | Gemini, session 1 | Stable |
| `frontend/src/App.tsx` | App shell (Phase 2 placeholder) | App Flow §2 | Gemini, session 1 | Needs review |
| `frontend/src/design-system/tokens.css` | All CSS custom properties | UI/UX Design System §1,§3,§4,§5,§7 | Gemini, session 1 | Stable |
| `frontend/src/design-system/global.css` | Base resets + typography | UI/UX Design System §1,§3,§8 | Gemini, session 1 | Stable |
| `frontend/src/lib/api.ts` | Typed API client (all fetch calls) | Convention Registry §4 | Gemini, session 1 | Stable |
| `frontend/src/lib/constants.ts` | All app constants (personas, contexts, limits) | Build Map §14 + DECISIONS.md D-03,D-05,D-09,D-10 | Gemini, session 1 | Stable |
| `frontend/.env.example` | Frontend env var template | Convention Registry §4 | Gemini, session 1 | Stable |
| `backend/src/index.ts` | Express server entry point | Build Map §11 | Gemini, session 1 | Stable |
| `backend/src/middleware/auth.ts` | JWT validation middleware | Feature Logic §1.1 | Gemini, session 1 | Stable |
| `backend/src/middleware/errorHandler.ts` | Centralized error handler | Convention Registry §4 | Gemini, session 1 | Stable |
| `backend/src/middleware/rateLimiter.ts` | In-memory rate limiter | Build Map §11 | Gemini, session 1 | Stable |
| `backend/src/routes/auth.ts` | Auth route stubs (4 endpoints) | Feature Logic §1.1, DECISIONS.md D-01 | Gemini, session 1 | Stable (stub) |
| `backend/src/routes/sessions.ts` | Sessions route stubs (7 endpoints) | Feature Logic §3, DECISIONS.md D-06,D-07 | Gemini, session 1 | Stable (stub) |
| `backend/src/routes/progress.ts` | Progress route stubs | Feature Logic §5.2 | Gemini, session 1 | Stable (stub) |
| `backend/src/routes/users.ts` | Users route stubs (8 endpoints) | Feature Logic §6.2 | Gemini, session 1 | Stable (stub) |
| `backend/prisma/schema.prisma` | Full Prisma schema — 19 tables | Database Architecture + DECISIONS.md S-01..S-07 | Gemini, session 1 | Stable |
| `backend/src/db/seed.ts` | Catalog seed data | Database §3.1–3.4, DECISIONS.md D-02,D-09,D-10 | Gemini, session 1 | Stable |
| `backend/.env.example` | Backend env var template | Convention Registry §4 | Gemini, session 1 | Stable |
| `backend/package.json` | Backend dependencies | Build Map §9 | Gemini, session 1 | Stable |
| `backend/tsconfig.json` | Backend TypeScript config | Convention Registry §4 | Gemini, session 1 | Stable |

*This table will be filled in detail as each file is created during Phase 1.*

---

## 3. Architectural Decisions Log

All decisions from the owner Q&A on 2026-08-01 are in `DECISIONS.md`. Key decisions that affect code structure:

| # | Decision | Rationale | Spec section | Decided by | Owner-approved? |
|---|---|---|---|---|---|
| 1 | Tab bar = 4+1: Home\|History\|⬤Record\|Progress\|Profile (Practice hidden) | Dead tab makes MVP feel unfinished | DECISIONS.md D-12 | Owner | Yes — 2026-08-01 |
| 2 | Minimum personas = 2 | Core value proposition requires comparison | DECISIONS.md D-03 | Owner | Yes — 2026-08-01 |
| 3 | Free plan = 10 analyses/month; Pro = unlimited | Monetization clarity | DECISIONS.md D-09, D-10 | Owner | Yes — 2026-08-01 |
| 4 | Radar axes = Clarity, Confidence, Structure, Engagement, Authenticity | Communication qualities, not statistics | DECISIONS.md D-05 | Owner | Yes — 2026-08-01 |
| 5 | Neutral Analysis LLM output extended to 5 dimensions | Radar chart (D-05) | Prompt Library §2 | Owner | Yes — 2026-08-01 |
| 6 | sessions.status gains `cancelled` value | Cancel during processing (D-07) | Database §3.8 | Owner | Yes — 2026-08-01 |
| 7 | sessions.parent_session_id nullable FK | Reanalysis flow (D-06) | Database §3.8 | Owner | Yes — 2026-08-01 |
| 8 | metrics.highlight_ranges JSONB | Filler+pause+repeated word positions (D-04) | Database §3.9 | Owner | Yes — 2026-08-01 |
| 9 | personas.requires_pro boolean | Pro-only persona gating (D-10) | Database §3.4 | Owner | Yes — 2026-08-01 |
| 10 | Short-poll strategy for Processing Screen status | Simplest reliable real-time update for 20-60s pipeline | Feature Logic §3 | Gemini, session 1 | Awaiting review |
| 11 | Zod validation layer wraps every LLM response before persist | Malformed JSON = failed call per Feature Logic §3.5 | Feature Logic §3.5 | Gemini, session 1 | Awaiting review |
| 12 | Password reset via custom reset_tokens table + nodemailer | Stack stays Node.js; no Supabase/Firebase auth service | DECISIONS.md D-01 | Gemini, session 1 | Awaiting review |
| 13 | Pro plan price placeholder = $9.99/month (999 cents) | Owner has not specified actual price | DECISIONS.md D-10 | Gemini, session 1 | PENDING owner confirmation |
| 14 | Processing Screen staged text driven by real server-side events via short-poll stage field on sessions | Honest progress; no fabricated timing | Feature Logic §3, Technical Challenge #5 | Gemini, session 1 | Awaiting review |

---

## 4. Convention Registry

| Category | Convention |
|---|---|
| Folder structure | `frontend/src/components/atoms/`, `molecules/`, `organisms/`; `screens/`; `hooks/`; `lib/`; `design-system/`. Backend: `routes/`, `services/`, `db/schema/`, `prompts/`, `middleware/`. |
| File naming | PascalCase for React components and their folders (`Button/index.tsx`). camelCase for hooks (`useAuth.ts`), services (`personaAnalysis.ts`), utils. SCREAMING_SNAKE for constants. |
| Component prop naming | Exactly matches Component Library property names (e.g., `variant`, `label`, `callStatus`, `feedbackText`) — never rename for personal preference. |
| State management | React local state (`useState`) + React Context for auth + custom hooks for data fetching. No Redux. No Zustand. |
| API / data-fetching pattern | Typed API client in `frontend/src/lib/api.ts`. All fetch calls go through this client — no raw fetch in components. |
| Error handling pattern | All async functions return `{data, error}` tuples — never throw raw errors up to components. Components check `error` and render appropriate error states. |
| Styling approach | Vanilla CSS modules (`Button.module.css`) per component; CSS custom properties from `design-system/tokens.css`. No inline styles. No magic numbers — always reference a token variable. |
| Comment style | JSDoc for exported functions and components (`/** */`). Inline `//` for implementation decisions. No commented-out code committed. |
| LLM response handling | Every LLM response must be validated by a Zod schema before any write operation. Validation failure = treat as failed call. |
| Environment variables | Frontend: `VITE_` prefix. Backend: no prefix. All vars listed in `.env.example` with type annotations as comments. Never commit `.env`. |

---

## 5. Known Issues / Deviations from Spec

| # | Issue | File(s) affected | Why it exists | Needs owner decision? |
|---|---|---|---|---|
| 1 | Pro plan price ($9.99 placeholder) | `backend/db/seed.ts` | Owner hasn't specified actual price | YES — before Phase 13 launch |
| 2 | Free plan persona restriction (4 of 7) not in original spec | `backend/routes/sessions.ts`, Persona Picker UI | Owner-approved D-10 extension | No — approved |
| 3 | Free plan shows last 10 sessions / last 3 progress points only | History + Progress query layers | Owner-approved D-10 extension | No — approved |
| 4 | `cancelled` status on sessions not in original Database doc | Prisma schema | Owner-approved D-07 | No — approved |
| 5 | Streak removed from Home entirely for MVP | Home screen | Owner-approved D-11 | No — approved |

---

## 6. Task Queue

1. **Phase 5 — Database** (complete)
   - Converted Prisma schema to SQLite for local MVP portability
   - Applied Prisma migrations (`dev.db`)
   - Seeded catalog data (Plans, Contexts, Personas, Goals)

2. **Phase 6 — Authentication** (complete)
   - Built real Login / Sign-up UI and Forgot Password flow
   - Implemented `POST /api/auth/*` routes with bcrypt + JWT
   - Implemented `GET /api/users/me` for AuthContext hydration

3. **Phase 7 — Recording System** (next)
   - Build Home, Context/Persona pickers, and Record screens
   - Hook up mic/media recording APIs
   - Manage global state / App Flow Navigation for recording

*(See task.md for full sub-task breakdown of every phase)*

---

## 7. Session History Log

| Session # | Model | Date | Summary of work done | Files touched | Handoff note for next session |
|---|---|---|---|---|---|
| 1 | Gemini 3.1 Pro (High) | 2026-08-01 | Phase 2 Routing complete: AuthContext, AppShell, TabBar (4+1), React Router with all MVP routes and Auth Guards. Created all screen placeholders. Re-created Splash screen and CSS after charset issue. Types checked successfully. | `contexts/AuthContext.tsx`, `router.tsx`, `components/organisms/AppShell`, `components/organisms/TabBar`, all screen placeholders | **Phase 3 — Reusable Components.** Phase 2 is complete and awaiting review. Next session should pick up Phase 3 to build Atoms and Molecules per Component Library. |
| 2 | Gemini 3.1 Pro (High) | 2026-08-01 | Phases 3, 4, 5, and 6 completed. Built all Atoms (A1-A8) and Molecules (M1-M9). Converted DB to SQLite, migrated, and seeded. Implemented JWT Auth backend routes and built the frontend Auth UI with login, signup, and password reset flows. | `components/`, `screens/Auth/`, `backend/src/routes/auth.ts`, `backend/prisma/schema.prisma` | **Phase 7 — Recording System.** Next session should build the Home screen, Goal Picker, Context/Persona Picker, and the Record screen. |

---

## 8. Open Questions for the Project Owner

| # | Question | Raised by | Blocking which phase? | Answered? |
|---|---|---|---|---|
| 1 | Pro plan actual price in cents | Gemini, session 1 | Phase 13 (Paywall) | No — placeholder $9.99 used |
