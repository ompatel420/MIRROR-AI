# Mirror AI — Cross-Model Continuity Protocol

Why switching between Claude Sonnet and Gemini 3.1 Pro mid-build breaks things, and the system that stops it from happening. This document has two parts: **the diagnosis** (so you understand what you're actually protecting against) and **the protocol** (the actual mechanism — a living ledger file plus a mandatory handoff prompt).

---

## Part 1 — Why This Actually Happens

This isn't random model flakiness. It's a specific, nameable failure mode, and it's worth understanding before you build the fix:

1. **No shared memory across models.** Claude's context of "why I structured the database this way" or "what I already built in Phase 6" does not transfer to Gemini. Gemini isn't picking up your project — it's picking up your *files*, cold, with zero reasoning history. It will re-derive decisions from scratch, and its defaults are not Claude's defaults.

2. **Different default conventions.** Naming style, folder structure instincts, error-handling patterns, how verbose comments are, how state is managed — every model has its own "house style" baked in from training. Without an explicit convention registry, model B will silently diverge from model A's choices, and the codebase starts fighting itself.

3. **Silent re-interpretation of ambiguity.** Where your spec docs left something open (a flagged gap), model A resolved it one way in code. Model B, seeing the same ambiguity fresh, may resolve it differently — not because it's wrong, but because it never saw model A's reasoning, only the output.

4. **Hallucinated project state.** If a new model isn't given an explicit, trustworthy account of "what already exists and where," it will often guess — assume a file exists that doesn't, assume a function is already built when it isn't, or rebuild something that's already there, badly, because it didn't verify first.

5. **No enforcement mechanism.** Even a perfect set of spec docs (which you have) describes the *target*, not the *current state*. Without a live, continuously-updated record of what's actually been built so far, every new session is starting an investigation from zero — and investigations under time/token pressure produce shortcuts and mistakes.

**The fix is not "write a better prompt."** The fix is an external, persistent, mandatory-to-read **state file** that every model session — regardless of which model — is required to read before doing anything and required to update before finishing. This turns "the model remembers" (which is impossible across models) into "the project remembers" (which is just a file).

---

## Part 2 — The Protocol

### 2.1 The Living Build Ledger

Create this as an actual file in your project root: **`PROJECT_STATE.md`**

It is not documentation *about* the product (that's your seven spec docs). It is documentation *of the build itself* — a continuously updated log of what exists, where, why, and what's next. Every model session reads it first and writes to it last. Nothing else in this protocol matters if this discipline breaks.

Below is the exact template. Create this file once, at Phase 1 of implementation, and never let it go stale.

````markdown
# Mirror AI — PROJECT STATE (Living Build Ledger)

> MANDATORY: Any AI model working on this project — Claude, Gemini, or otherwise —
> must read this file completely before writing, editing, or deleting anything.
> This file must be updated before ending any working session, no exceptions.
> Do not summarize or skip sections when reading. Do not skip updating a section
> because "nothing changed there" — write "No change this session" explicitly
> so the next reader knows it was checked, not skipped.

---

## 0. Session Header (update this at the START of every session)

| Field | Value |
|---|---|
| Current date/time | |
| Model working this session | (e.g. Claude Sonnet 4 / Gemini 3.1 Pro High) |
| Resuming from session # | |
| Task(s) picked up from Task Queue (§6) | |

---

## 1. Current Phase & Milestone Status

Mirrors the 14-phase implementation plan. Update the status column every session.

| Phase | Name | Status | Last touched by | Notes |
|---|---|---|---|---|
| 1 | Project Structure | Not started / In progress / Done | | |
| 2 | Routing | | | |
| 3 | Reusable Components | | | |
| 4 | Design System | | | |
| 5 | Database | | | |
| 6 | Authentication | | | |
| 7 | Recording System | | | |
| 8 | AI Processing | | | |
| 9 | Persona Engine | | | |
| 10 | Reports | | | |
| 11 | History | | | |
| 12 | Progress | | | |
| 13 | Settings | | | |
| 14 | Final Polish | | | |

**Never mark a phase "Done" until the human (project owner) has explicitly approved it.** A model marking its own work complete is not sufficient — write "Awaiting review" instead.

---

## 2. File-by-File Build Ledger

**The single most important table in this document.** Every file that exists in the project must have a row here. If a file isn't listed here, treat it as untrusted/unverified — read it before assuming what it does.

| File path | Purpose (1 line) | Implements (spec doc + section) | Created/last modified by | Status |
|---|---|---|---|---|
| `/src/components/Button.tsx` | Primary/Secondary/Ghost button atom | Component Library §A1 | Claude, session 3 | Stable |
| `/src/db/schema/sessions.ts` | `sessions` table definition | Database §3.8 | Claude, session 5 | Stable |
| ... | | | | |

Rules for this table:
- **Add a row the moment a file is created** — not at the end of the session, immediately, so a mid-session crash or cutoff doesn't lose the record.
- **"Implements" must cite the exact spec section**, e.g. `Feature Logic §3.5`, `Component Library §M2`, `Database §3.11` — not just the doc name. This is what lets a new model verify its own work against the source of truth instead of against its assumptions.
- **Status** is one of: `Stable` (built and matches spec, not currently being touched) / `In progress` (mid-edit this session) / `Needs review` (built but owner hasn't confirmed) / `Known issue` (see §5).
- Never delete a row when a file is deleted — mark it `Removed` with a one-line reason, so history isn't lost.

---

## 3. Architectural Decisions Log

Every non-obvious choice, in the order made. This is what stops model B from silently re-deciding something model A already resolved.

| # | Decision | Rationale | Spec section it resolves | Decided by | Owner-approved? |
|---|---|---|---|---|---|
| 1 | e.g. "Custom context labels stored as free text on `sessions.context_label`, only when `context.key = 'custom'`" | Database doc left exact custom-context storage unspecified | Database §3.2, Feature Logic gap #4 | Claude, session 4 | Yes — confirmed 2026-XX-XX |
| ... | | | | | |

**A new model must never overturn a row in this table without flagging it to the owner first and getting a new "Owner-approved" entry.** Disagreeing silently and building differently is exactly the failure mode this file exists to prevent.

---

## 4. Convention Registry (enforced house style — do not deviate)

Fill this in once, early, and treat it as law for every subsequent session regardless of model.

| Category | Convention |
|---|---|
| Folder structure | |
| File naming | (e.g. PascalCase components, camelCase utils) |
| Component prop naming | (e.g. matches Component Library's documented property names exactly) |
| State management approach | |
| API/data-fetching pattern | |
| Error handling pattern | |
| Styling approach | (e.g. CSS variables matching Design System tokens, no inline magic numbers) |
| Comment style | |
| Test file convention (if applicable) | |

If a model is about to do something that isn't covered here and will likely recur (a new pattern), it must **add a row here before proceeding**, not just use its own instinct and move on.

---

## 5. Known Issues / Deviations from Spec

Anything currently in the codebase that doesn't fully match the spec docs — bugs, TODOs, deliberate temporary shortcuts. Nothing gets silently left broken; it gets logged here so the next session (any model) sees it immediately instead of discovering it the hard way.

| # | Issue | File(s) affected | Why it exists | Needs owner decision? |
|---|---|---|---|---|
| ... | | | | |

---

## 6. Task Queue (what happens next, in order)

The literal to-do list, ordered, specific enough that a cold-start model session can pick up item #1 without asking "what should I do."

1. 
2. 
3. 

**Rule:** before ending a session, the model must either complete a queue item and remove it, or leave it in progress with a clear note of exactly how far it got (e.g. "Table schema written, migration not yet run, seed data not yet added").

---

## 7. Session History Log

One entry per session, appended — never edited or deleted, so the full history of the build is reconstructable.

| Session # | Model | Date | Summary of work done | Files touched (ref §2) | Handoff note for next session |
|---|---|---|---|---|---|
| 1 | Claude Sonnet 4 | | | | |
| 2 | Gemini 3.1 Pro High | | | | |
| ... | | | | | |

The **"Handoff note"** column is the single most important piece of writing in this entire file. It should read like a message from one engineer to the next on the same team — not a summary for a human observer, but an operational note: "I stopped mid-way through Phase 9, the persona catalog table is seeded but `session_personas` insert logic isn't wired up yet, next step is connecting the Persona Selection Tile's onSelect to that insert."

---

## 8. Open Questions for the Project Owner

Anything ambiguous enough that guessing would be risky. A model should add to this list rather than silently resolving something uncertain, and should check this list before assuming it's free to make a judgment call.

| # | Question | Raised by | Blocking which phase? | Answered? |
|---|---|---|---|---|
| ... | | | | |

````

---

### 2.2 The Model-Switch Prompt

Paste this **verbatim, every single time** you start a new session — whether you're switching from Claude to Gemini, Gemini back to Claude, or even resuming the same model after a break. Don't paraphrase it per-session; consistency of the instruction itself matters as much as consistency of the ledger.

````
You are resuming work on the Mirror AI project. This is not a fresh project —
substantial work already exists. Before doing or suggesting anything:

1. Read PROJECT_STATE.md in full — every section, not a summary. Pay specific
   attention to §2 (File-by-File Build Ledger), §3 (Architectural Decisions
   Log), §4 (Convention Registry), and §7's most recent Session History entry
   and its Handoff Note.

2. Read the seven source specification documents if any part of them isn't
   already in your context: Build Map, UI/UX Design System, App Flow, Prompt
   Library, Feature Logic, Database Architecture, Component Library. These
   remain the single source of truth for what the product IS. PROJECT_STATE.md
   is the source of truth for what has already been BUILT.

3. Before writing or editing anything, verify against the actual filesystem
   that what PROJECT_STATE.md claims exists actually exists, and that it
   matches what's logged. If you find a mismatch, STOP and report it — do not
   silently proceed on either the file or your own inspection alone.

4. Summarize back to me, in a few sentences: what phase/milestone we're
   currently on, what the last session's handoff note said, and which Task
   Queue item you're about to start. Wait for my confirmation before proceeding
   if anything about that summary feels uncertain to you.

5. Follow the Convention Registry (§4) exactly, even where it conflicts with
   your own default style. If you're about to introduce a new pattern not
   covered there, add it to the registry first, in writing, before using it.

6. Do not overturn any entry in the Architectural Decisions Log (§3) without
   flagging it to me explicitly and getting a new owner-approved entry. Silent
   re-decisions are the exact failure mode this protocol exists to prevent.

7. Work only on the current Task Queue item(s) I've directed you to, or the
   next unclaimed item if I haven't specified. Do not jump ahead to a later
   phase "while you're at it."

8. Before ending this session — whether because the task is complete, you're
   hitting a limit, or I've told you to stop — you MUST:
   a. Update §2 with every file created/modified/removed this session.
   b. Add any new decisions to §3, any new conventions to §4, any new issues
      to §5.
   c. Update the Task Queue (§6) to reflect what's actually left.
   d. Append a new row to §7 with an operational, specific Handoff Note — not
      a generic "made progress" note. Write it as if the next engineer (who
      might be a completely different AI model) has to continue from nothing
      but this note and the filesystem.
   e. Add anything genuinely ambiguous to §8 rather than guessing.

Confirm you've completed step 4 (the summary) before writing any code.
````

---

## Part 3 — Operating Rules for You (the project owner)

A few things worth doing on your side to make this actually hold up over a long, multi-model build:

- **Create `PROJECT_STATE.md` during Phase 1**, before any other code exists. It should be the second file in the repo, right after your seven spec docs land in it.
- **Never manually skip the handoff prompt** "just this once" because you're in a hurry — that's exactly when the drift happens.
- **Spot-check the ledger yourself occasionally**, especially §2 and §3 — models can be told to keep a ledger honestly and still occasionally under-report (e.g., forgetting to log a small file). A five-minute skim every few sessions catches this before it compounds.
- **When you notice Gemini (or Claude) doing something that contradicts §3 or §4**, stop it immediately and point it at the specific row it's violating, rather than letting it finish and fixing it after. Mid-task correction is far cheaper than post-task rework.
- **Treat "Owner-approved" in §3 as a real gate.** If a model asks you to approve a decision, actually read it before saying yes — the log is only as trustworthy as your review discipline.
- If a session ends badly (hit a limit mid-task, crashed, produced something clearly wrong), **write the Handoff Note yourself** for that session rather than trusting the model to self-report accurately in a degraded state — this is the one place manual intervention is worth it.

Part 4 — Emergency Recovery Protocol
# Part 4 — Emergency Recovery Protocol

Sometimes a model session ends unexpectedly.

Examples:

- Context window exceeded.
- Model crashed.
- Internet interruption.
- Partial code generation.
- File corruption.
- Session accidentally closed.

When this happens, NEVER continue coding immediately.

Instead, follow this recovery checklist.

## Step 1

Read PROJECT_STATE.md completely.

## Step 2

Verify every file modified in the previous session.

## Step 3

Compare the actual project with the Session History Log.

## Step 4

Identify incomplete work.

## Step 5

Repair inconsistencies before continuing.

Never continue development on an inconsistent project state.

If recovery cannot be completed confidently, stop and ask the project owner.


Part 5 — Quality Gate Protocol
# Part 5 — Quality Gate Protocol

Before marking ANY milestone complete, perform a Quality Gate.

Every completed feature must satisfy ALL of the following.

□ Matches Build Map

□ Matches UI Design System

□ Matches App Flow

□ Matches Feature Logic

□ Matches Component Library

□ Matches Database Design

□ Matches Prompt Library

□ No console errors

□ No TypeScript errors

□ No broken navigation

□ Responsive

□ Reusable

□ Clean code

□ Owner approved

If even one requirement fails,

DO NOT mark the milestone complete.
Part 6 — Forbidden Behaviors
# Part 6 — Forbidden Behaviors

The following behaviors are prohibited.

❌ Rewriting architecture without approval.

❌ Renaming files for personal preference.

❌ Changing folder structure without approval.

❌ Ignoring documentation.

❌ Creating duplicate components.

❌ Hardcoding values already defined elsewhere.

❌ Using inconsistent naming.

❌ Leaving TODOs without logging them.

❌ Replacing existing implementations without checking PROJECT_STATE.md.

❌ Marking work complete without owner approval.

❌ Guessing requirements.

If uncertain,

ASK.

Never assume.
Part 7 — Definition of Done
# Part 7 — Definition of Done

A feature is considered complete only when:

✓ Code implemented

✓ UI matches design

✓ Navigation works

✓ Database connected (if applicable)

✓ AI prompt integrated (if applicable)

✓ Errors handled

✓ Loading states implemented

✓ PROJECT_STATE.md updated

✓ Session History updated

✓ Owner approves

Until then,

Status = Awaiting Review
Part 8 — Project Philosophy
# Part 8 — Project Philosophy

Mirror AI is built around one principle:

"Understand before building."

Every implementation decision must prioritize:

1. Maintainability
2. Readability
3. Reusability
4. Consistency
5. Documentation
6. User Experience

Speed is never more important than consistency.

A slower, correct implementation is preferred over a faster inconsistent one.

When multiple valid solutions exist,

choose the one that best aligns with the existing architecture rather than introducing a new pattern.

Every change should make the project easier to understand for the next engineer, whether human or AI.