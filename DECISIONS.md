# Mirror AI — Approved Decisions Log

> These answers were given by the project owner on 2026-08-01 and are now authoritative.
> Any AI model working on this project must treat these as locked decisions.
> To override any decision below, stop and ask the owner explicitly — never re-decide silently.

---

## Group A — Auth / Onboarding

### D-01 · Password Reset (Q1)
**Decision:** Password reset IS included in MVP via email link.
**Implementation:** Custom reset-token table in PostgreSQL + nodemailer (stack stays Node.js+Express+PostgreSQL — no Supabase/Firebase auth service).
**UI:** "Forgot password?" link visible on Login screen; clicking it opens a "Enter your email" sub-flow.
**Not in spec originally.** Owner confirmed as required for MVP.
**Resolved by:** Owner, 2026-08-01

### D-02 · Goal Picker Selection Mode (Q2)
**Decision:** Multi-select. User can select any number of goals.
**Goals list:** Job Interview, Public Speaking, Startup Pitch, Teaching, Podcast.
**Storage:** `user_goals` junction table (already designed for multi-select in Database §3.7).
**Resolved by:** Owner, 2026-08-01

---

## Group B — Persona Picker

### D-03 · Minimum Personas (Q3)
**Decision:** Minimum 2 personas, maximum 4.
**Source doc conflict resolved:** Feature Logic §2.4 (min=2) overrides App Flow §5's ambiguous wording.
**Reason:** One persona gives no comparative perspective — the core value proposition requires at least two views.
**Resolved by:** Owner, 2026-08-01

---

## Group C — Report Screen

### D-04 · Transcript Highlights Scope (Q4)
**Decision for MVP:** Highlight THREE types of transcript markers:
1. **Filler words** (um, uh, like, you know, actually, basically, so…) — regex, same word list as WPM computation
2. **Pauses** — detected from STT word-level timestamps; gap > 0.5 seconds between words constitutes a pause
3. **Repeated words** — regex detection of consecutive or near-consecutive identical words

**Explicitly NOT in MVP:** "Strong lines" and "rushed sections" — moved to V2 (require deeper NLP).

**Implementation note:** STT call must request word-level timestamps (supported by both Whisper and AssemblyAI). Highlight positions stored as `highlight_ranges` JSON column on `metrics` table — array of `{start: number, end: number, type: 'filler'|'pause'|'repeated'}`.

**Schema change:** Add `highlight_ranges JSONB` column to `metrics` table (not in original spec).
**Resolved by:** Owner, 2026-08-01

### D-05 · Radar Chart Axes (Q5)
**Decision:** Five axes, all communication qualities:
1. Clarity
2. Confidence
3. Structure
4. Engagement
5. Authenticity

**Explicitly rejected:** WPM and Filler Words as axes (those belong in the MetricBar row, not the DNA chart).
**Values source:** Clarity + Confidence come from the Neutral Analysis LLM call. Structure, Engagement, Authenticity must be added to the Neutral Analysis prompt output schema as three additional scored dimensions.

**Prompt Library change required:** Neutral Analysis prompt (Prompt Library §2) output schema must be extended from `{clarity, confidence}` to `{clarity, confidence, structure, engagement, authenticity}` — each with `{score, justification}`.

**Metrics table change:** Add `structure_score DECIMAL(3,1)`, `structure_justification TEXT`, `engagement_score DECIMAL(3,1)`, `engagement_justification TEXT`, `authenticity_score DECIMAL(3,1)`, `authenticity_justification TEXT` columns to `metrics` table.

**Overall score formula update:** Overall score = average(clarity, confidence, structure, engagement, authenticity, mean(persona_scores)) — now 5 neutral dimensions instead of 2.
**Resolved by:** Owner, 2026-08-01

### D-06 · "Try a Different Persona" Flow (Q6)
**Decision:** Option B — create a new session row, copy transcript and metrics, skip re-transcription, only regenerate persona feedback with the new persona selection.
**New endpoint:** `POST /sessions/:id/reanalyze` — accepts new persona list; creates child session with `parent_session_id` FK pointing to source session.
**Schema change:** Add `parent_session_id UUID NULLABLE FK → sessions.id (Set null on delete)` to `sessions` table (not in original spec).
**History behavior:** Both the original session and the reanalysis session appear as separate History entries.
**Resolved by:** Owner, 2026-08-01

---

## Group D — Processing / History

### D-07 · Cancel During Processing (Q7)
**Decision:** Yes — Processing Screen has a cancel button.
**On cancel:**
- `sessions.status` transitions to `cancelled` (new status value — not in original spec state machine)
- Recording file is **kept** in object storage
- In-flight LLM jobs are abandoned (not awaited)
- Session can be "resumed" later: `POST /sessions/:id/process` re-triggers pipeline from the transcript step if transcript already exists, from STT if not
**State machine update:** `uploaded → processing → done / failed / cancelled`; `cancelled →(resume)→ processing`
**Schema change:** Add `cancelled` to `sessions.status` enum.
**UI:** Cancel button on Processing Screen → Confirmation modal ("Cancel analysis? Your recording is kept.") → on confirm, status set to cancelled, user returned to Home.
**Resolved by:** Owner, 2026-08-01

### D-08 · Failed Sessions in History (Q8)
**Decision:** Show failed sessions in History with "Tap to retry" affordance.
**UI:** SessionCard `status=failed` variant (see Component Library M4) renders with muted styling and a "Retry" affordance. Tapping retries via `POST /sessions/:id/process`.
**Also applies to:** `status=cancelled` sessions — show with "Tap to resume" affordance (same retry mechanism).
**Resolved by:** Owner, 2026-08-01

---

## Group E — Monetization

### D-09 · Free Tier Session Cap (Q9)
**Decision:** 10 analyses per month (calendar month, not rolling 30 days).
**Unlimited:** Recordings before analysis (i.e., the file upload step is free; only the "Analyze" tap counts against the cap).
**Seed data:** `plans` table: `{key: 'free', session_cap_monthly: 10, price_cents: 0}`.
**Gate logic:** Count `sessions` rows for this user where `created_at >= first day of current calendar month AND status != 'failed' AND status != 'cancelled'` — only successful analysis starts count against quota.
**Resolved by:** Owner, 2026-08-01

### D-10 · Pro Plan Feature Set (Q10)
**Decision:** Pro unlocks:
1. Unlimited analyses (no monthly cap)
2. All 7 personas available (free plan limited to 4 — see note below)
3. Longer recordings (10 minutes vs 3 minutes for free)
4. Full session history (free plan shows last 10 sessions only — see note)
5. Progress analytics (full; free plan shows last 3 sessions only — see note)
6. Future Practice Arena access (V2, auto-unlocked on Pro)

> **Implementation note for free-tier persona limit:** The free plan gives access to 4 of 7 personas (Teacher, HR, Friend, General Audience by default — the "safe" accessible set). Investor, CEO, Beginner are Pro-only. This gates naturally by checking `users.plan_id` in the persona catalog query. **Schema change:** Add `requires_pro BOOLEAN NOT NULL DEFAULT false` to `personas` table.

> **Implementation note for history/progress limits:** Free users see last 10 sessions in History and last 3 data points in Progress. Applied as query-level limits, not data deletion.

**Paywall copy:**
- Free: "10 analyses/month · 4 personas · 3-min recordings · Last 10 sessions"
- Pro: "Unlimited analyses · All 7 personas · 10-min recordings · Full history · Full progress analytics"

**Seed data:** `plans` table: `{key: 'pro', session_cap_monthly: null, price_cents: TBD_BY_OWNER, billing_interval: 'monthly'}`.

> [!NOTE]
> **Price not specified.** Owner must provide the Pro price in cents before the Paywall Screen is built (Phase 13). Placeholder: 999 cents ($9.99/month). Confirm before launch.

**Resolved by:** Owner, 2026-08-01

---

## Group F — Design / V2 Scope

### D-11 · Streak on Home Dashboard (Q11)
**Decision:** Do not calculate. Do not show fake data. Either show "Coming soon" label or remove the streak element entirely from Home for MVP.
**Implementation:** Remove streak from Home layout for MVP. Home shows: Greeting + "New session" CTA + Growth snapshot + Recent sessions + Suggested focus area ("Next step" card).
**Resolved by:** Owner, 2026-08-01

### D-12 · Tab Bar Layout (Q12)
**Decision:** Practice tab hidden for MVP. 4+1 tab bar:
```
Home  |  History  |  ⬤ Record (center, prominent)  |  Progress  |  Profile
```
**Deviation from original spec:** Build Map §4 specified `Home | Record | Progress | Practice | Profile`. Practice is removed; History is promoted to a top-level tab in its place. This changes the tab count from 5 to 5 (still 5, History replaces Practice).
**Reason:** A dead/stubbed tab makes the MVP feel unfinished.
**Resolved by:** Owner, 2026-08-01

### D-13 · V2 Notifications Trigger (Q13)
**Decision:** Deferred entirely. Not to be designed or built during MVP. Re-raise when V2.3 is scoped.
**Resolved by:** Owner, 2026-08-01

---

## Schema Changes Summary (all deviations from the original Database Architecture doc)

| # | Table | Change | Reason |
|---|---|---|---|
| S-01 | `metrics` | Add `highlight_ranges JSONB NULLABLE` | Filler + pause + repeated word positions (D-04) |
| S-02 | `metrics` | Add `structure_score`, `structure_justification`, `engagement_score`, `engagement_justification`, `authenticity_score`, `authenticity_justification` | Radar chart axes (D-05) |
| S-03 | `sessions` | Add `parent_session_id UUID NULLABLE FK → sessions.id Set null` | Reanalysis flow (D-06) |
| S-04 | `sessions` | Add `cancelled` to `status` enum | Cancel during processing (D-07) |
| S-05 | `personas` | Add `requires_pro BOOLEAN NOT NULL DEFAULT false` | Pro-only persona gating (D-10) |
| S-06 | `plans` | `price_cents` for pro = placeholder 999 cents (pending owner confirmation) | Pro pricing (D-10) |
| S-07 | New table | `password_reset_tokens (id, user_id FK, token_hash, expires_at, used_at)` | Password reset flow (D-01) |

## Prompt Library Changes Summary

| # | Prompt | Change | Reason |
|---|---|---|---|
| P-01 | Neutral Analysis (§2) | Add `structure`, `engagement`, `authenticity` to output schema | Radar chart axes (D-05) |
