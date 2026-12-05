# Mirror AI — Database Architecture

Implementation-ready schema documentation, derived from the Build Map's MVP data model (§10) and extended to cover every feature defined in the Feature Logic document — session pipeline, retention loop, monetization, and V2-scoped features. No SQL: this is the design layer that a schema/migration would be written *from*, in whatever the eventual stack's migration syntax is (Prisma, Django ORM, raw migrations, etc.).

---

## 0. Design Principles

These decisions apply across every table below and aren't repeated per-entry:

1. **Every table has a surrogate primary key** (`id`, type UUID) rather than a natural key, even where a natural key (like `email`) exists — natural keys still get a unique constraint, but never serve as the PK. This keeps foreign keys stable if a "natural" value ever needs to change.
2. **`created_at` and `updated_at` on every table** unless explicitly noted otherwise — standard audit trail, cheap to include, expensive to retrofit.
3. **Lookup/catalog tables over hardcoded enums** for anything the product will plausibly extend post-launch (contexts, personas, plans, goals). The Build Map hardcodes these as string enums in its MVP schema; this document promotes them to catalog tables specifically because personas and contexts are both named as growth areas ("custom/unlockable personas," "custom context") in the Build Map's own V2 list. Everything that is genuinely fixed for the life of the product (e.g., session `status`) stays a constrained string, not a table.
4. **Soft delete, not hard delete, for `sessions` and `users`** — except where the Settings "Delete my data" flow (Feature Logic §6.2) explicitly requires a real, permanent delete for privacy-compliance reasons. That flow is called out specifically in the `users` table notes.
5. **Large binary/media content never lives in the database.** `recording_url` on `sessions` is a pointer to object storage (S3 or equivalent, per Build Map §9) — the database stores references, not files.
6. **Junction tables separate "what was requested" from "what happened.**" Persona selection (`session_personas`) and persona feedback (`persona_feedback`) are two different tables, not one — this directly supports the partial-failure design already specified in the Feature Logic document (a persona can be selected and fail independently of the others).

---

## 1. Entity-Relationship Diagram

Grouped by domain for readability. Full relationship list with cardinalities follows in Section 2.

### 1.1 Catalog / Lookup Domain

```
┌─────────────┐   ┌─────────────┐   ┌─────────────┐   ┌─────────────┐
│    plans    │   │  contexts   │   │  personas   │   │    goals    │
├─────────────┤   ├─────────────┤   ├─────────────┤   ├─────────────┤
│ id (PK)     │   │ id (PK)     │   │ id (PK)     │   │ id (PK)     │
│ key         │   │ key         │   │ key         │   │ key         │
│ label       │   │ label       │   │ display_name│   │ label       │
│ session_cap │   │ is_active   │   │ description │   └─────────────┘
│ price_cents │   └─────────────┘   │ is_custom   │
└─────────────┘                     │ is_active   │
                                     └─────────────┘
```

### 1.2 Identity & Billing Domain

```
┌─────────────┐        ┌──────────────────┐        ┌─────────────┐
│    users    │───1:N──│  subscriptions    │───N:1──│    plans    │
├─────────────┤        ├──────────────────┤        └─────────────┘
│ id (PK)     │        │ id (PK)           │
│ email       │        │ user_id (FK)      │
│ password_h. │        │ plan_id (FK)      │
│ plan_id(FK) │        │ status            │
│ created_at  │        │ period_start/end  │
└──────┬──────┘        └──────────────────┘
       │
       │ N:M (via junction)
       ▼
┌──────────────┐        ┌─────────────┐
│  user_goals  │──N:1───│    goals    │
├──────────────┤        └─────────────┘
│ user_id (FK) │
│ goal_id (FK) │
└──────────────┘
```

### 1.3 Core Session Pipeline Domain

```
┌─────────────┐        ┌──────────────────┐
│    users    │──1:N───│     sessions      │
└─────────────┘        ├──────────────────┤        ┌─────────────┐
                        │ id (PK)          │──N:1───│  contexts   │
                        │ user_id (FK)     │        └─────────────┘
                        │ context_id (FK)  │
                        │ status           │
                        │ transcript       │
                        │ overall_score    │
                        └────────┬─────────┘
                                 │ 1:1
                                 ▼
                        ┌──────────────────┐
                        │      metrics      │
                        ├──────────────────┤
                        │ session_id (PK/FK)│
                        │ wpm              │
                        │ filler_count     │
                        │ clarity_score    │
                        │ confidence_score │
                        └──────────────────┘

┌──────────────────┐        ┌─────────────┐
│ session_personas  │──N:1───│  personas   │
├──────────────────┤        └─────────────┘
│ id (PK)           │
│ session_id (FK)   │───N:1──→ sessions
│ persona_id (FK)   │
└──────────────────┘

┌──────────────────┐        ┌─────────────┐
│ persona_feedback   │──N:1───│  personas   │
├──────────────────┤        └─────────────┘
│ id (PK)           │
│ session_id (FK)   │───N:1──→ sessions
│ persona_id (FK)   │
│ feedback_text     │
│ score             │
│ call_status       │
└──────────────────┘

┌──────────────────┐
│    suggestions     │───N:1──→ sessions
├──────────────────┤
│ id (PK)           │
│ session_id (FK)   │
│ action / reason    │
│ priority           │
└──────────────────┘
```

### 1.4 Retention & Recommendation Domain

```
┌─────────────┐        ┌──────────────────┐
│    users    │──1:N───│    milestones      │
└──────┬──────┘        ├──────────────────┤
       │                │ id (PK)           │
       │ 1:N             │ user_id (FK)      │
       ▼                └──────────────────┘
┌──────────────────┐
│  recommendations   │
├──────────────────┤
│ id (PK)            │
│ user_id (FK)        │──N:1──→ users
│ source_session_id   │──N:1──→ sessions
│ recommended_persona │──N:1──→ personas
│ recommended_context │──N:1──→ contexts
└──────────────────┘
```

### 1.5 Notifications Domain

```
┌─────────────┐        ┌────────────────────────┐
│    users    │──1:N───│ notification_preferences │
└──────┬──────┘        ├────────────────────────┤
       │                │ id (PK), user_id (FK)   │
       │ 1:N             │ category, enabled        │
       ▼                └────────────────────────┘
┌─────────────┐        ┌──────────────────┐
│   devices    │        │ notifications_log │
├─────────────┤        ├──────────────────┤
│ id (PK)      │        │ id (PK)           │
│ user_id (FK) │        │ user_id (FK)      │
│ device_token │        │ trigger_type       │
└─────────────┘        └──────────────────┘
```

### 1.6 V2 — AI Coach Domain

```
┌─────────────┐        ┌──────────────────────┐        ┌──────────────────┐
│    users    │──1:N───│  coach_conversations   │──1:N───│  coach_messages    │
└─────────────┘        ├──────────────────────┤        ├──────────────────┤
                        │ id (PK)               │        │ id (PK)           │
                        │ user_id (FK)          │        │ conversation_id(FK)│
                        └──────────────────────┘        │ recommendation_id  │──N:1──→ recommendations
                                                          │  (FK, nullable)    │
                                                          └──────────────────┘
```

---

## 2. Relationship Summary (Cardinality Matrix)

| Parent | Child | Cardinality | FK column (on child) | On parent delete |
|---|---|---|---|---|
| `plans` | `users` | 1 : N | `users.plan_id` | Restrict (a plan in use can't be deleted) |
| `plans` | `subscriptions` | 1 : N | `subscriptions.plan_id` | Restrict |
| `users` | `subscriptions` | 1 : N | `subscriptions.user_id` | Cascade |
| `users` | `user_goals` | 1 : N | `user_goals.user_id` | Cascade |
| `goals` | `user_goals` | 1 : N | `user_goals.goal_id` | Restrict |
| `users` | `sessions` | 1 : N | `sessions.user_id` | Cascade (see §6.2 deletion note) |
| `contexts` | `sessions` | 1 : N | `sessions.context_id` | Restrict |
| `sessions` | `metrics` | 1 : 1 | `metrics.session_id` | Cascade |
| `sessions` | `session_personas` | 1 : N | `session_personas.session_id` | Cascade |
| `personas` | `session_personas` | 1 : N | `session_personas.persona_id` | Restrict |
| `sessions` | `persona_feedback` | 1 : N | `persona_feedback.session_id` | Cascade |
| `personas` | `persona_feedback` | 1 : N | `persona_feedback.persona_id` | Restrict |
| `sessions` | `suggestions` | 1 : N | `suggestions.session_id` | Cascade |
| `users` | `milestones` | 1 : N | `milestones.user_id` | Cascade |
| `users` | `recommendations` | 1 : N | `recommendations.user_id` | Cascade |
| `sessions` | `recommendations` | 1 : N | `recommendations.source_session_id` | Cascade |
| `personas` | `recommendations` | 1 : N | `recommendations.recommended_persona_id` | Restrict |
| `contexts` | `recommendations` | 1 : N | `recommendations.recommended_context_id` | Restrict |
| `users` | `notification_preferences` | 1 : N | `notification_preferences.user_id` | Cascade |
| `users` | `devices` | 1 : N | `devices.user_id` | Cascade |
| `users` | `notifications_log` | 1 : N | `notifications_log.user_id` | Cascade |
| `users` | `coach_conversations` | 1 : N | `coach_conversations.user_id` | Cascade |
| `coach_conversations` | `coach_messages` | 1 : N | `coach_messages.conversation_id` | Cascade |
| `recommendations` | `coach_messages` | 1 : N (optional) | `coach_messages.recommendation_id` | Set null |

**Reading "on delete":**
- **Cascade** — deleting the parent deletes dependent children (e.g., deleting a user removes their sessions, notifications, etc. — this is what the Settings "Delete my data" flow relies on).
- **Restrict** — deleting the parent is blocked while children reference it (e.g., you can't delete a `persona` that historical `persona_feedback` rows still point to — catalog rows get deactivated via `is_active`, never deleted, for exactly this reason).
- **Set null** — the child survives, the reference is cleared (used only for the optional Coach-to-recommendation link, since a coach message is still meaningful without its recommendation).

---

## 3. Table-by-Table Documentation

### 3.1 `plans` *(catalog)*

**Purpose:** Defines the commercial tiers (free/pro, and any future tier) as data rather than hardcoded logic — directly enables the Feature Logic document's flagged future improvement of tiered plans without a schema change.

**Primary Key:** `id` (UUID)

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK | Surrogate key |
| `key` | String | Unique, not null | Machine-readable identifier (`free`, `pro`) |
| `label` | String | Not null | Display name shown in Settings/Paywall |
| `session_cap_monthly` | Integer | Nullable | Free-tier session limit; null = unlimited (pro) |
| `price_cents` | Integer | Not null, default 0 | Price in smallest currency unit, avoids float rounding |
| `billing_interval` | String (enum: `monthly`, `annual`, `none`) | Not null | Supports future annual billing without new columns |
| `is_active` | Boolean | Not null, default true | Retire a plan without deleting historical references |

**Foreign Keys:** none (root catalog table)

**Indexes:** unique index on `key`

---

### 3.2 `contexts` *(catalog)*

**Purpose:** The Interview/Pitch/Lecture/Meeting/Podcast/Custom list from Context Selection (Feature Logic §2.3) — promoted from a hardcoded enum to a table so "Custom" can eventually store a genuine user-authored label rather than a fixed placeholder.

**Primary Key:** `id` (UUID)

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK | Surrogate key |
| `key` | String | Unique, not null | Machine-readable (`interview`, `pitch`, `custom`, …) |
| `label` | String | Not null | Display label |
| `is_active` | Boolean | Not null, default true | Deactivate without breaking historical `sessions` rows |

**Foreign Keys:** none

**Indexes:** unique index on `key`

---

### 3.3 `personas` *(catalog)*

**Purpose:** The Teacher/Investor/HR/Friend/CEO/Beginner/General Audience list, plus room for V2 custom/unlockable personas (Build Map §2). Storing personas as rows (rather than a fixed enum) is what makes "add a persona without shipping a new build" possible.

**Primary Key:** `id` (UUID)

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK | Surrogate key |
| `key` | String | Unique, not null | Machine-readable (`teacher`, `investor`, …) |
| `display_name` | String | Not null | Shown on PersonaCard |
| `description` | String | Not null | One-line description shown in the picker |
| `prompt_version` | String | Not null | Version tag pointing at the current system prompt in the Prompt Library — lets a prompt be revised without silently changing historical feedback's provenance |
| `is_custom` | Boolean | Not null, default false | True for V2 user-created personas |
| `created_by_user_id` | UUID | Nullable, FK → `users.id` | Only populated for custom personas; null for the seven built-ins |
| `is_active` | Boolean | Not null, default true | Deactivate without breaking historical `persona_feedback` rows |

**Foreign Keys:** `created_by_user_id` → `users.id` (Set null on user delete — a custom persona a deleted user made doesn't need to vanish if other users could plausibly still see it, though V2 sharing rules would refine this)

**Indexes:** unique index on `key`; index on `created_by_user_id` (for "my custom personas" lookups)

---

### 3.4 `goals` *(catalog)*

**Purpose:** Backs the onboarding Goal Picker ("what do you want to improve?"). Modeled as a catalog + junction rather than a single column on `users`, since the App Flow document's own phrasing ("select goal(s)") leaves multi-select ambiguous — this design supports either without a future migration.

**Primary Key:** `id` (UUID)

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK | Surrogate key |
| `key` | String | Unique, not null | Machine-readable (`interviews`, `pitches`, `teaching`, …) |
| `label` | String | Not null | Display label in the Goal Picker |

**Foreign Keys:** none

**Indexes:** unique index on `key`

---

### 3.5 `users`

**Purpose:** The root identity table — every other piece of user-generated data hangs off this row. Backs Sign Up/Login (Feature Logic §1.1) and Settings/Profile (§6.2).

**Primary Key:** `id` (UUID)

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK | Surrogate key |
| `email` | String | Unique, not null | Login identifier |
| `password_hash` | String | Nullable | Null if the account uses OAuth-only login |
| `auth_provider` | String (enum: `password`, `google`, `apple`) | Not null, default `password` | Supports the Feature Logic §1.1 future improvement (social login) without restructuring |
| `name` | String | Nullable | Display name, editable via Profile Edit |
| `plan_id` | UUID | FK → `plans.id`, not null | Current active plan — denormalized onto `users` for fast reads on every session-creation gate check, kept in sync by the `subscriptions` table on plan change |
| `notification_opt_in` | Boolean | Not null, default true | Master switch, separate from per-category rows in `notification_preferences` |
| `status` | String (enum: `active`, `deleted`) | Not null, default `active` | See deletion note below |
| `created_at` | Timestamp | Not null | Account creation |
| `updated_at` | Timestamp | Not null | Last profile change |
| `last_login_at` | Timestamp | Nullable | Used for inactivity-nudge triggers (V2.3) |

**Foreign Keys:** `plan_id` → `plans.id` (Restrict)

**Indexes:** unique index on `email`; index on `plan_id`; index on `last_login_at` (supports the inactivity-nudge query scanning for stale users)

**Deletion note:** "Delete my data" (Feature Logic §6.2) is a **genuine hard delete**, not the soft `status = deleted` flag — this table is the one deliberate exception to Principle 4. The flag exists for other purposes (e.g., disabling a suspicious account) where reversibility matters; a user-initiated privacy deletion does not get that safety net, and cascades through every table above via the FK `on delete: cascade` rules in §2.

---

### 3.6 `subscriptions`

**Purpose:** Billing history — separated from `users.plan_id` (which only holds the *current* plan) so past subscription periods, cancellations, and payment-provider references are preserved for support and analytics without bloating the users table.

**Primary Key:** `id` (UUID)

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK | Surrogate key |
| `user_id` | UUID | FK → `users.id`, not null | Owner |
| `plan_id` | UUID | FK → `plans.id`, not null | Plan for this period |
| `status` | String (enum: `active`, `canceled`, `past_due`, `expired`) | Not null | Payment sheet state, per Feature Logic §6.1 |
| `external_reference` | String | Nullable | Payment provider's transaction/subscription ID (App Store, Play Billing, Stripe, etc.) |
| `period_start` | Timestamp | Not null | |
| `period_end` | Timestamp | Nullable | Null while active/ongoing |
| `created_at` | Timestamp | Not null | |

**Foreign Keys:** `user_id` → `users.id` (Cascade); `plan_id` → `plans.id` (Restrict)

**Indexes:** index on `user_id`; index on `status` (supports billing dashboards/dunning queries)

---

### 3.7 `user_goals` *(junction)*

**Purpose:** Many-to-many link between a user and their selected onboarding goal(s).

**Primary Key:** Composite (`user_id`, `goal_id`)

| Column | Type | Constraints | Description |
|---|---|---|---|
| `user_id` | UUID | FK → `users.id`, part of composite PK | |
| `goal_id` | UUID | FK → `goals.id`, part of composite PK | |
| `created_at` | Timestamp | Not null | When this goal was selected |

**Foreign Keys:** `user_id` → `users.id` (Cascade); `goal_id` → `goals.id` (Restrict)

**Indexes:** the composite PK itself serves as the primary lookup index; add a secondary index on `goal_id` alone if goal-popularity analytics become a query pattern

---

### 3.8 `sessions`

**Purpose:** The central table of the entire product — one row per record/upload → analyze cycle. Every other pipeline table (`metrics`, `session_personas`, `persona_feedback`, `suggestions`) hangs off this one. Directly implements the `sessions.status` state machine from the Build Map and Feature Logic Appendix.

**Primary Key:** `id` (UUID)

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK | Surrogate key |
| `user_id` | UUID | FK → `users.id`, not null | Owner |
| `context_id` | UUID | FK → `contexts.id`, not null | Selected context |
| `source_type` | String (enum: `recorded`, `uploaded`, `practice_live`) | Not null | `practice_live` reserved for V2 Practice Arena, which the Feature Logic document specifies reuses this same Report pipeline rather than a parallel table |
| `practice_mode` | String (enum: `interview`, `pitch`, `debate`, `teaching`) | Nullable | Only populated when `source_type = practice_live` |
| `recording_url` | String | Nullable | Pointer into object storage, not the file itself |
| `transcript` | Text | Nullable | Populated after successful STT (Feature Logic §3.2) |
| `duration_seconds` | Integer | Not null | Capped at 180 per the 3-minute recording limit |
| `overall_score` | Decimal(3,1) | Nullable | Code-computed, not LLM-generated (Feature Logic §3.6) |
| `verdict` | String | Nullable | One-line narrative from the Overall Summary call |
| `top_strength` | String | Nullable | |
| `top_improvement_area` | String | Nullable | |
| `status` | String (enum: `uploaded`, `processing`, `done`, `failed`) | Not null, default `uploaded` | Drives Processing Screen and Report gating |
| `created_at` | Timestamp | Not null | |
| `updated_at` | Timestamp | Not null | |
| `completed_at` | Timestamp | Nullable | Set when `status` transitions to `done`; used for growth-chart time-series queries |

**Foreign Keys:** `user_id` → `users.id` (Cascade); `context_id` → `contexts.id` (Restrict)

**Indexes:**
- Index on `(user_id, created_at DESC)` — the single most common query in the product: "list this user's sessions, newest first" (History screen)
- Index on `(user_id, context_id)` — supports "Compare to last session" (find the most recent prior session with the same context)
- Index on `status` — supports background workers scanning for stuck `processing` rows (timeout detection)
- Consider a full-text index on `transcript` once transcript search becomes a real feature (flagged as a future improvement, not built for MVP)

---

### 3.9 `metrics`

**Purpose:** Holds the two code-computed values (WPM, filler count) and the two LLM-judged values (clarity, confidence) for a session — one row per session, matching the Build Map's original schema exactly.

**Primary Key:** `session_id` (also the FK — enforces the 1:1 relationship without a separate surrogate key, since this table cannot exist independently of its session)

| Column | Type | Constraints | Description |
|---|---|---|---|
| `session_id` | UUID | PK, FK → `sessions.id` | |
| `wpm` | Integer | Nullable | Computed in code (Feature Logic §3.3) |
| `filler_word_count` | Integer | Nullable | Computed in code |
| `clarity_score` | Decimal(3,1) | Nullable | From Neutral Analysis LLM call |
| `clarity_justification` | String | Nullable | One-sentence justification, shown alongside the score |
| `confidence_score` | Decimal(3,1) | Nullable | From Neutral Analysis LLM call |
| `confidence_justification` | String | Nullable | |
| `updated_at` | Timestamp | Not null | |

**Foreign Keys:** `session_id` → `sessions.id` (Cascade)

**Indexes:** the PK doubles as the lookup index (always fetched by `session_id`); no additional indexes needed — this table is never queried independently of its parent session

---

### 3.10 `session_personas` *(junction)*

**Purpose:** Records which personas were **selected** for a session, separately from whether their feedback call **succeeded** (`persona_feedback`, next). This split is what makes the partial-failure UX (a "Retry this perspective" chip on one failed persona while the others render normally) queryable: the app can always compare "requested" vs. "returned" without inferring it from absence.

**Primary Key:** `id` (UUID)

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK | Surrogate key |
| `session_id` | UUID | FK → `sessions.id`, not null | |
| `persona_id` | UUID | FK → `personas.id`, not null | |
| `created_at` | Timestamp | Not null | |

**Foreign Keys:** `session_id` → `sessions.id` (Cascade); `persona_id` → `personas.id` (Restrict)

**Indexes:** unique composite index on `(session_id, persona_id)` — prevents selecting the same persona twice for one session; index on `session_id` for the common "which personas did this session request" lookup

---

### 3.11 `persona_feedback`

**Purpose:** One row per persona **call outcome** per session — the actual AI-generated reaction, score, and status of that specific call. This is the table the Report Screen's PersonaCards render directly from.

**Primary Key:** `id` (UUID)

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK | Surrogate key |
| `session_id` | UUID | FK → `sessions.id`, not null | |
| `persona_id` | UUID | FK → `personas.id`, not null | |
| `feedback_text` | Text | Nullable | Null while `call_status = failed` or `pending` |
| `score` | Decimal(3,1) | Nullable | Clamped to 1.0–10.0 range at write time |
| `focus_area` | String | Nullable | Short phrase from the LLM response |
| `call_status` | String (enum: `pending`, `success`, `failed`) | Not null, default `pending` | Drives the "Retry this perspective" chip |
| `retry_count` | Integer | Not null, default 0 | Guards against infinite retry loops on a persistently failing call |
| `created_at` | Timestamp | Not null | |
| `updated_at` | Timestamp | Not null | |

**Foreign Keys:** `session_id` → `sessions.id` (Cascade); `persona_id` → `personas.id` (Restrict)

**Indexes:** unique composite index on `(session_id, persona_id)` — one feedback row per persona per session, mirroring `session_personas`; index on `call_status` — supports a background job that finds and surfaces/retries stuck `failed` rows

---

### 3.12 `suggestions`

**Purpose:** The 3–5 prioritized, actionable items from the Improvement Suggestions call (Feature Logic §3.6) — modeled as its own table (rather than a JSON blob on `sessions`) so items can be individually ordered, and so a future feature ("mark suggestion as practiced") has something to attach to.

**Primary Key:** `id` (UUID)

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK | Surrogate key |
| `session_id` | UUID | FK → `sessions.id`, not null | |
| `action` | String | Not null | The specific, actionable instruction |
| `reason` | String | Not null | Why, grounded in the transcript/metrics |
| `priority` | String (enum: `high`, `medium`, `low`) | Not null | |
| `sort_order` | Integer | Not null | Preserves the LLM's original priority ordering on render |

**Foreign Keys:** `session_id` → `sessions.id` (Cascade)

**Indexes:** index on `(session_id, sort_order)` — the exact access pattern the Report Screen uses

---

### 3.13 `milestones`

**Purpose:** Cached, pre-computed growth callouts ("+23% clarity vs. two months ago") for the Progress screen. Modeled as a table rather than computed live on every Progress-screen load, so the comparison window logic runs once (e.g., nightly or on session completion) instead of on every visit — a deliberate scalability choice as session history grows per user.

**Primary Key:** `id` (UUID)

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK | Surrogate key |
| `user_id` | UUID | FK → `users.id`, not null | |
| `metric_key` | String (enum: `clarity`, `confidence`, `wpm`, `filler_word_count`, `overall_score`) | Not null | Which metric this milestone describes |
| `delta_percent` | Decimal(5,1) | Nullable | e.g., `23.0` for "+23%" |
| `comparison_window_days` | Integer | Not null | e.g., `60` for "vs. two months ago" |
| `description` | String | Not null | Rendered copy, e.g. "+23% clarity vs. two months ago" |
| `achieved_at` | Timestamp | Not null | When this milestone became true |

**Foreign Keys:** `user_id` → `users.id` (Cascade)

**Indexes:** index on `(user_id, achieved_at DESC)` — Progress screen always fetches a user's most recent milestones first

---

### 3.14 `recommendations`

**Purpose:** Caches the Next Practice Recommendation LLM output (Feature Logic §5.3) so the same suggestion can be shown consistently on both Home and the Report Screen without two separate (and potentially divergent) LLM calls, and so the AI Coach (V2) can reuse a recommendation it silently generated rather than re-prompting.

**Primary Key:** `id` (UUID)

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK | Surrogate key |
| `user_id` | UUID | FK → `users.id`, not null | |
| `source_session_id` | UUID | FK → `sessions.id`, nullable | The session whose weak point triggered this recommendation |
| `recommended_persona_id` | UUID | FK → `personas.id`, not null | |
| `recommended_context_id` | UUID | FK → `contexts.id`, not null | |
| `reason` | String | Not null | One-sentence plain-language reason |
| `cta_label` | String | Not null | Button label text |
| `status` | String (enum: `active`, `dismissed`, `acted_on`) | Not null, default `active` | Tracks whether the user engaged with it |
| `created_at` | Timestamp | Not null | |

**Foreign Keys:** `user_id` → `users.id` (Cascade); `source_session_id` → `sessions.id` (Cascade); `recommended_persona_id` → `personas.id` (Restrict); `recommended_context_id` → `contexts.id` (Restrict)

**Indexes:** index on `(user_id, status, created_at DESC)` — "get this user's current active recommendation" is the exact query Home and the Report footer both run

---

### 3.15 `notification_preferences`

**Purpose:** Per-category push notification toggles (Feature Logic §6.2's future improvement of granular categories, built in from the start rather than a single blanket boolean, since it costs nothing extra at design time).

**Primary Key:** `id` (UUID)

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK | Surrogate key |
| `user_id` | UUID | FK → `users.id`, not null | |
| `category` | String (enum: `inactivity_nudge`, `milestone_alert`, `unfinished_session`) | Not null | |
| `enabled` | Boolean | Not null, default true | |

**Foreign Keys:** `user_id` → `users.id` (Cascade)

**Indexes:** unique composite index on `(user_id, category)`

---

### 3.16 `devices`

**Purpose:** Push notification tokens, one row per device a user is logged into — required for the Nudge/Notification feature (V2.3) to actually dispatch anything.

**Primary Key:** `id` (UUID)

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK | Surrogate key |
| `user_id` | UUID | FK → `users.id`, not null | |
| `device_token` | String | Unique, not null | Platform push token |
| `platform` | String (enum: `ios`, `android`, `web`) | Not null | |
| `created_at` | Timestamp | Not null | |
| `last_used_at` | Timestamp | Nullable | Prune stale tokens that haven't been refreshed recently |

**Foreign Keys:** `user_id` → `users.id` (Cascade)

**Indexes:** unique index on `device_token`; index on `user_id`

---

### 3.17 `notifications_log`

**Purpose:** Audit trail of every generated/sent nudge (V2.3) — supports the Feature Logic document's own flagged future improvement of A/B testing nudge phrasing against re-engagement, which is impossible without a historical record of what was sent and when.

**Primary Key:** `id` (UUID)

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK | Surrogate key |
| `user_id` | UUID | FK → `users.id`, not null | |
| `trigger_type` | String | Not null | e.g. `3_days_inactive`, `improved_score` |
| `notification_text` | String | Not null | The actual generated/dispatched copy |
| `used_fallback_template` | Boolean | Not null, default false | Tracks generation failures per Feature Logic §V2.3's error handling |
| `sent_at` | Timestamp | Not null | |
| `opened_at` | Timestamp | Nullable | Populated via push-receipt callback, if the platform supports it |

**Foreign Keys:** `user_id` → `users.id` (Cascade)

**Indexes:** index on `(user_id, sent_at DESC)`; index on `trigger_type` (supports A/B analysis queries grouped by trigger)

---

### 3.18 `coach_conversations` *(V2)*

**Purpose:** One row per AI Coach chat thread — kept separate from `coach_messages` so a user's conversation can be listed/resumed without loading every message.

**Primary Key:** `id` (UUID)

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK | Surrogate key |
| `user_id` | UUID | FK → `users.id`, not null | |
| `started_at` | Timestamp | Not null | |
| `last_message_at` | Timestamp | Not null | Denormalized for fast "most recent conversation" sorting |

**Foreign Keys:** `user_id` → `users.id` (Cascade)

**Indexes:** index on `(user_id, last_message_at DESC)`

---

### 3.19 `coach_messages` *(V2)*

**Purpose:** Individual turns within a Coach conversation. Deliberately plain text, not JSON — the Prompt Library specifies the Coach prompt is conversational, unlike every other AI call in the product.

**Primary Key:** `id` (UUID)

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | PK | Surrogate key |
| `conversation_id` | UUID | FK → `coach_conversations.id`, not null | |
| `sender` | String (enum: `user`, `coach`) | Not null | |
| `message_text` | Text | Not null | |
| `recommendation_id` | UUID | FK → `recommendations.id`, nullable | Populated only when the Coach's reply is paired with a silent structured recommendation call (Feature Logic §V2.2) |
| `created_at` | Timestamp | Not null | |

**Foreign Keys:** `conversation_id` → `coach_conversations.id` (Cascade); `recommendation_id` → `recommendations.id` (Set null)

**Indexes:** index on `(conversation_id, created_at)` — messages always fetched in conversation order

---

## 4. Indexing Strategy — Summary Rationale

Rather than indexing defensively on every column, indexes here are chosen against the actual access patterns named in the Feature Logic document:

| Access pattern | Feature it serves | Index |
|---|---|---|
| "This user's sessions, newest first" | History (5.1) | `sessions(user_id, created_at DESC)` |
| "Prior session, same context, for this user" | Compare to Last Session (4.3) | `sessions(user_id, context_id)` |
| "Sessions stuck in processing past a timeout" | Processing failure detection (3.2–3.6) | `sessions(status)` |
| "Which personas did this session request / return" | Partial-failure retry UI (3.5) | `session_personas(session_id, persona_id)` unique; `persona_feedback(session_id, persona_id)` unique |
| "Failed persona calls needing retry" | Retry background job | `persona_feedback(call_status)` |
| "This session's suggestions, in order" | Report rendering (3.6, 4.1) | `suggestions(session_id, sort_order)` |
| "This user's most recent milestones" | Progress (5.2) | `milestones(user_id, achieved_at DESC)` |
| "This user's current active recommendation" | Next Practice card (5.3) | `recommendations(user_id, status, created_at DESC)` |
| "This user's notification history, most recent first" | Nudge A/B analysis (V2.3) | `notifications_log(user_id, sent_at DESC)` |
| "This user's most recent Coach conversation" | AI Coach (V2.2) | `coach_conversations(user_id, last_message_at DESC)` |

Every unique index doubles as a data-integrity constraint, not just a performance aid — e.g., `session_personas(session_id, persona_id)` unique prevents the application layer from ever accidentally recording the same persona twice for one session, which would silently break the partial-failure UI's "one chip per persona" assumption.

---

## 5. Future Scalability

Ordered roughly by when each concern would actually start to bite, from "day one" to "only matters at real scale":

**5.1 — Object storage stays separate from the database (already designed in, not deferred)**
`recording_url` is a pointer, never a blob column. As session volume grows, media storage and database storage scale independently — this is the single most important scalability decision in the schema and it costs nothing to do from day one.

**5.2 — `transcript` as a text column, with a future move to a search-optimized store**
For MVP, `transcript` living directly on `sessions` is fine. Once transcript search across a user's full history becomes a real feature (flagged as a future improvement in the Feature Logic document's History section), the transcript content should move to a dedicated full-text search index (e.g., a search engine or a Postgres `tsvector` column) rather than relying on the primary OLTP table for search queries — keeps the hot path (session creation, status polling) fast as transcript volume grows.

**5.3 — Read replicas for the Report/History/Progress read paths**
The write path (session pipeline, status transitions) and the read path (History browsing, Progress charts, Report re-opens) have very different load shapes — writes are bursty per-session, reads are constant background traffic. A read replica for `sessions`, `metrics`, `persona_feedback`, and `milestones` is the natural first horizontal-scaling step once a single primary starts showing read contention.

**5.4 — Time-partitioning `sessions` and `notifications_log` by `created_at`**
Both tables grow unboundedly and are almost always queried with a recency filter (`ORDER BY created_at DESC`, or "sessions from the last N months" for the growth chart). Range-partitioning by month once either table passes a few million rows keeps index sizes manageable without changing any query shape the application already uses.

**5.5 — Caching layer in front of `recommendations` and `milestones`**
Both tables already exist specifically to avoid recomputing expensive logic (LLM calls, growth-window math) on every page load. The next step at scale is a cache (Redis or equivalent) in front of them for the single most-recently-active-user hot path, with the table itself remaining the source of truth and system of record.

**5.6 — Moving `notifications_log` to an event/analytics store**
This table is append-only, high-volume, and primarily used for aggregate analysis (A/B testing nudge copy) rather than transactional lookups. Once volume is meaningful, it's a strong candidate to move out of the primary OLTP database entirely into an event pipeline or analytics warehouse, keeping only a thin recent-activity slice (e.g., last 30 days) in the transactional store for the notification-preferences UI.

**5.7 — Multi-tenancy groundwork for V3 (Enterprise/school accounts)**
The Build Map explicitly mentions enterprise/school accounts and team dashboards as V3 stretch goals, not to be built now. This schema doesn't add an `organization_id` column speculatively — doing so before the feature is designed would guess at a shape (flat multi-tenant? hierarchical teams? shared session visibility rules?) that isn't specified anywhere in the source docs. The concrete, low-regret preparation step is that every core table already keys strictly off `user_id`, not off any assumed personal/individual-only context — so introducing an `organizations` table and an `organization_id` FK on `users` later is an additive migration, not a restructuring one.

**5.8 — Custom persona moderation queue (V2)**
Once `personas.is_custom = true` rows are user-generated, a future `persona_moderation_status` concern (pending/approved/rejected) will likely be needed before custom personas are visible to anyone beyond their creator. Not added now since custom personas themselves are V2/unscoped — noted here so it isn't a surprise when that feature is designed.

---

## 6. Appendix — Consistency Notes with the Feature Logic Document

- The **partial-failure design** for persona feedback (Feature Logic §3.5) is the reason `session_personas` and `persona_feedback` are two tables rather than one — this is the clearest example in this schema of a UX decision driving a structural database decision, not the other way around.
- The **overall score being code-computed, never LLM-generated** (Feature Logic §3.6, Prompt Library §2) is reflected in `sessions.overall_score` having no corresponding "LLM call reference" column — there's nothing to trace back to, by design.
- The **six flagged gaps** in the Feature Logic document that touch data (goal multi-select ambiguity, failed-session visibility in History, account-deletion failure handling) are each addressed structurally here: `user_goals` supports multi-select without commitment either way; `sessions.status = failed` rows are never deleted or hidden by the schema itself, leaving the *display* decision to the application layer where it belongs; and the hard-delete-only exception on `users` (§3.5 notes) is written down explicitly rather than left implicit.
