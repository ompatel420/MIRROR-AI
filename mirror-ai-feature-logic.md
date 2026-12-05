# Mirror AI — Feature Logic Document

A system-architecture-level breakdown of every feature defined in the Build Map. For each feature: **Purpose, Input, Processing, Output, Error Cases, Future Improvements**, plus a flow diagram. No implementation code — this is a logic and contract specification, meant to sit between the Build Map (what to build) and actual engineering (how to build it).

Cross-referenced against the App Flow Document (navigation), UI/UX Design System (states/semantics), and Prompt Library (exact AI call contracts) so nothing here contradicts those documents. Where a feature spans multiple documents, this file is the place their logic gets unified.

---

## 0. How to Read This Document

Each feature entry uses the same six-part structure:

- **Purpose** — why this feature exists, in one loop-relevant sentence
- **Input** — what data/state must exist before this feature can run
- **Processing** — the logic steps, in order, including any branching
- **Output** — what data/state exists after this feature completes, and what downstream feature consumes it
- **Error Cases** — everything that can go wrong and how the system responds (never a raw error code, per Build Map §15)
- **Future Improvements** — V2/V3 ideas explicitly deferred, not built now

Diagrams use this notation:
```
[Feature/State]     a discrete state or screen
──→                 sequential step
├─→ / └─→           branch
(condition)         guard/decision
```

Features are grouped into six systems, mirroring the product's actual architecture rather than the screen inventory's flat list:

1. Identity & Onboarding
2. Capture (Record/Upload)
3. Analysis Pipeline (the AI engine — the core differentiator)
4. Report Delivery
5. Retention Loop (History, Progress, Recommendations)
6. Account & Monetization

V2-scoped features (Practice Arena, AI Coach, Notifications) are included at the end for completeness, per Build Map §2, but flagged as out of MVP scope throughout.

---

## SYSTEM 1 — Identity & Onboarding

### 1.1 Sign Up / Login

**Purpose**
Establish a persistent identity so sessions, metrics, and progress can be tied to a single user across time — the entire "growth over time" value proposition depends on this existing first.

**Input**
- New user: email + password (or OAuth identity token, if supported)
- Returning user: existing credentials

**Processing**
1. Validate credential format (email shape, password length/strength).
2. New user → create `users` row (`id, name, email, created_at, plan=free`).
3. Returning user → verify credentials against stored record.
4. On success, issue a session/auth token.
5. Branch: is this the user's first login ever?
   - Yes → route to Goal Picker (1.2)
   - No → route to Home

**Output**
- A valid, persisted `users` record
- An active auth session
- A routing decision (Goal Picker vs. Home)

**Error Cases**
| Case | System response |
|---|---|
| Email already registered (signup) | Inline message: account exists, offer login instead |
| Invalid credentials (login) | Inline message: incorrect email or password — no distinction between "wrong email" and "wrong password" (avoids leaking which accounts exist) |
| Weak password | Inline validation before submission, not after |
| Network failure during auth call | Retry action, no partial account created |

**Future Improvements**
- Social login (Google/Apple) to reduce signup friction
- Email verification step
- Password reset flow (not specified in current source docs — flagged gap)

```
[Splash]
  ──→ [Sign Up / Login]
        ├─→ (credentials invalid) ──→ inline error ──→ retry
        └─→ (credentials valid)
              ├─→ (first-ever login) ──→ [Goal Picker] ──→ [Home]
              └─→ (returning user)    ──────────────────→ [Home]
```

---

### 1.2 Goal Picker (Onboarding)

**Purpose**
Capture the user's primary intent ("what do you want to improve?") on day one — used to bias early suggested-practice nudges before there's any session history to learn from.

**Input**
- Selection from a fixed list (interviews, pitches, teaching, etc. — same category space as Context Selection, 2.3)

**Processing**
1. Present goal options as single- or multi-select chips.
2. Store selection against the `users` record (or a lightweight preferences field — not in the current data model, flagged as a gap).
3. Route to Home.

**Output**
- A stored initial-goal preference, consumed by Home's "Suggested focus area" module until real session data exists

**Error Cases**
| Case | System response |
|---|---|
| User selects nothing and tries to continue | "Skip" is allowed — goal picker informs but never blocks onboarding entirely |

**Future Improvements**
- Use the goal to pre-filter which personas are shown first in the Persona Picker
- Multi-goal weighting instead of single selection

```
[Sign Up] ──→ [Goal Picker]
  ├─→ select goal(s) ──→ store preference ──→ [Home]
  └─→ tap "Skip"       ──────────────────────→ [Home] (empty-state defaults apply)
```

---

## SYSTEM 2 — Capture (Record / Upload)

### 2.1 Record Audio/Video

**Purpose**
The primary input mechanism — captures the raw communication sample the entire product analyzes. This is step one of the one loop everything is built around (Build Map §1).

**Input**
- Microphone/camera permission state
- User-initiated start/stop actions

**Processing**
1. Check permission state; if not yet granted, trigger OS permission prompt.
2. On grant, initialize capture: show waveform + running timer.
3. Recording continues until either:
   - User taps Stop, or
   - Duration hits the hard cap (3:00) → auto-stop
4. On stop, hand the raw file to Preview.
5. From Preview: "Re-record" discards and restarts capture; "Use this take" proceeds to Context + Persona Picker (2.3) carrying the file forward.

**Output**
- A raw audio/video file (local, not yet uploaded) attached to a not-yet-created session
- Duration metadata (`duration_seconds`)

**Error Cases**
| Case | System response |
|---|---|
| Mic/camera permission denied | Inline "Permission denied" state + "Open Settings" (external) → back to Record Screen |
| User backgrounds/closes app mid-capture | Recording is **not** preserved — user returns to a fresh Record Screen on relaunch (explicit architecture decision, App Flow §3; avoids resumable-draft complexity for a 3-minute cap) |
| User taps back/close mid-recording | Confirmation dialog: "Discard this recording?" → Confirm discards and returns Home; Cancel resumes |

**Future Improvements**
- Resumable drafts if the duration cap is ever raised significantly
- Real-time waveform-based coaching cues during capture (e.g., pace warning) — would require live audio analysis, out of MVP scope

```
[Record Screen]
  ──→ (permission not granted) ──→ OS prompt ──┬─→ granted ──→ capture begins
  │                                              └─→ denied  ──→ Permission Error state
  ──→ capture begins (waveform + timer)
        ├─→ hits 3:00 cap ──→ auto-stop ──→ [Preview]
        └─→ manual Stop   ──────────────→ [Preview]
  [Preview]
    ├─→ "Re-record" ──→ back to fresh [Record Screen]
    └─→ "Use this take" ──→ [Context + Persona Picker]
```

---

### 2.2 Upload Instead

**Purpose**
Secondary input path for users who already have a recording (e.g., recorded elsewhere, or re-analyzing a past take) — rejoins the exact same downstream pipeline as live recording so there's only one analysis system, not two.

**Input**
- A file selected via the native device file picker

**Processing**
1. User taps "Upload instead" → native file picker opens (outside the app).
2. On file selection, validate:
   - Format supported?
   - Within duration/size limit?
3. If invalid → inline validation message, offer "Choose another file."
4. If valid → begin upload with progress indicator.
5. On upload success → hand off to Context + Persona Picker (2.3), identically to the Record path.

**Output**
- A stored/uploaded audio/video file, `recording_url` populated
- Duration metadata

**Error Cases**
| Case | System response |
|---|---|
| User cancels file picker | No-op, return to Upload Screen unchanged |
| Wrong format / exceeds duration or size limit | Rejected before upload; inline validation message |
| Upload fails mid-transfer (connection drop) | "Retry upload" — file stays queued locally until success or user cancels |

**Future Improvements**
- Resumable/chunked uploads for large files or poor connections
- Background upload (allow navigating away while upload continues)

```
[Record Screen] ──→ tap "Upload instead"
  ──→ [Upload Screen] ──→ "Choose file" ──→ native file picker
        ├─→ user cancels ──→ back to [Upload Screen], unchanged
        └─→ user selects file
              ├─→ invalid ──→ inline validation ──→ "Choose another file" ──→ (retry picker)
              └─→ valid ──→ upload progress
                    ├─→ fails ──→ Upload Error state ──→ Retry
                    └─→ succeeds ──→ [Context + Persona Picker]
```

---

### 2.3 Context Selection

**Purpose**
Tells the system what kind of communication this is (interview, pitch, lecture, meeting, podcast, custom) — this single value shapes which personas make sense to offer and is later used to filter "Compare to last session" candidates and history.

**Input**
- One of: Interview | Pitch | Lecture | Meeting | Podcast | Custom

**Processing**
1. Present context chips, single-select.
2. Store selection in local session-draft state (not yet persisted to DB — session isn't created until Analyze is tapped).
3. Selection is a precondition, alongside persona selection, for enabling the "Analyze" button.

**Output**
- `context_type` value, carried forward into the eventual `sessions` row

**Error Cases**
| Case | System response |
|---|---|
| User taps Analyze with no context selected | Button remains disabled — not a submittable error, a guard |

**Future Improvements**
- Custom context: free-text label instead of a fixed chip, with the system inferring the closest built-in persona set
- Auto-suggest context based on file metadata or transcript content (e.g., detect pitch-like language)

```
[Context + Persona Picker] — Step 1
  Interview | Pitch | Lecture | Meeting | Podcast | Custom
    ──→ tap one chip ──→ context_type set ──→ (enables Analyze once personas also chosen)
```

---

### 2.4 Persona Selection

**Purpose**
The product's core differentiator — lets the user choose which simulated audience members will react to their recording, from 2–4 of: Teacher, Investor, HR, Friend, CEO, Beginner, General Audience.

**Input**
- 2–4 persona selections from the fixed list

**Processing**
1. Present persona checkboxes, each with a one-line description.
2. Enforce selection bounds: minimum 2, maximum 4 (per Build Map's Persona Picker feature; App Flow's picker allows 1 minimum per its own step description — **architecture note:** treat 2 as the enforced floor per Build Map, since it's the more specific of the two source docs on this exact constraint).
3. Store selection in local session-draft state alongside `context_type`.
4. "Analyze" button enables only once both context and ≥2 personas are set.

**Output**
- A list of selected `persona_type` values, carried forward into the session creation step

**Error Cases**
| Case | System response |
|---|---|
| Fewer than the minimum selected | Analyze stays disabled |
| More than 4 selected | Selection is capped — the 5th tap either does nothing or prompts de-selecting one first |

**Future Improvements**
- Custom/unlockable personas (explicitly V2 per Build Map §2)
- Persona recommendations based on the chosen context (e.g., auto-suggest Investor + CEO for "Pitch")

```
[Context + Persona Picker] — Step 2
  Teacher | Investor | HR | Friend | CEO | Beginner | General Audience
    ──→ tap 2–4 personas ──→ persona_types set
  "Analyze" button
    ├─→ disabled while context unset OR persona count out of [2,4]
    └─→ enabled once both valid ──→ see 3.1 (session creation gate)
```

---

## SYSTEM 3 — Analysis Pipeline (the core engine)

This is the system referenced in Build Map §7 and fully specified in the Prompt Library. It runs entirely server-side (API keys never touch the frontend) and is the one part of the product where "get it right" matters more than anywhere else — it's what's actually being sold.

### 3.1 Session Creation & Free-Tier Gate

**Purpose**
The single choke point where a draft (file + context + personas) becomes a real, billable unit of AI work — and where the free-tier limit is enforced, so no partial/uncompletable session is ever created for a user who can't finish it.

**Input**
- Validated file (from 2.1 or 2.2)
- `context_type` (from 2.3)
- `persona_types[]` (from 2.4)
- Current user's plan and session count

**Processing**
1. On "Analyze" tap, check: has this user (on the free plan) exceeded their session quota?
   - Yes → route to Paywall, **before** any session row is created
   - No → proceed
2. Create `sessions` row: `status = uploaded`.
3. Trigger the processing pipeline (3.2 → 3.6) either synchronously via `POST /sessions/:id/process` or automatically on upload completion.

**Output**
- A persisted `sessions` row with `status = uploaded`, or
- A redirect to Paywall with no session created

**Error Cases**
| Case | System response |
|---|---|
| Free-tier limit reached | Redirect to Paywall; "Upgrade" → Subscription flow (6.1); "Not now" → back to picker, draft preserved |
| Session row fails to create (DB/network error) | Generic retry, user stays on picker, nothing partially created |

**Future Improvements**
- Soft-warn users approaching their limit ("1 session left this month") before they hit the hard wall
- Grace sessions / trial credits for new users

```
[Context + Persona Picker] ──→ tap "Analyze"
  ├─→ (free-tier limit reached) ──→ [Paywall Screen]
  │     ├─→ "Upgrade" ──→ Subscription flow (6.1)
  │     └─→ "Not now" ──→ back to picker (draft kept)
  └─→ (limit not reached)
        ──→ create `sessions` row (status: uploaded)
        ──→ [Processing Screen] begins
```

---

### 3.2 Speech-to-Text Transcription

**Purpose**
Converts the raw audio into text — the foundation every other analysis feature (metrics, neutral scoring, persona feedback, transcript view) depends on. Nothing downstream can run without this succeeding first.

**Input**
- The session's audio/video file
- `session.status = uploaded`

**Processing**
1. Send file to speech-to-text service (Whisper API / AssemblyAI, per Build Map §9).
2. On success: store transcript text against the session; flip `status → processing`.
3. On failure: flip `status → failed`.
4. Processing Screen shows "Transcribing…" for the duration of this step (per Build Map §15's staged loading text).

**Output**
- `sessions.transcript` populated
- `sessions.status = processing` (success) or `failed` (error)

**Error Cases**
| Case | System response |
|---|---|
| STT call errors out | Processing Error state: "Something went wrong analyzing this session" + Retry (re-runs from transcription) or Discard |
| STT call times out | Same recovery as above |
| Audio is silent/unintelligible | Not explicitly specified in source docs — **flagged gap.** Recommended handling: treat as a transcription failure with a more specific message ("We couldn't detect clear speech in this recording") rather than the generic error, since the generic "Retry" would fail identically a second time |

**Future Improvements**
- Speaker diarization (useful for Meeting/Interview contexts with multiple voices)
- Confidence scoring per transcript segment, surfaced subtly in the transcript view

```
session.status: uploaded
  ──→ [STT call] ──→ "Transcribing…" (Processing Screen)
        ├─→ success ──→ transcript stored ──→ status: processing ──→ continue to 3.3 + 3.4
        └─→ failure ──→ status: failed ──→ Processing Error state
```

---

### 3.3 Metrics Computation (WPM, Filler Word Count)

**Purpose**
Produces the two "cheap, high-perceived-value" objective metrics (Build Map §2) without any AI call — pure arithmetic and regex, so it's fast, free, and perfectly consistent session-to-session (unlike LLM-generated numbers, per Prompt Library §2's explicit note).

**Input**
- `sessions.transcript`
- `sessions.duration_seconds`

**Processing**
1. `wpm = word_count / (duration_seconds / 60)` — pure math.
2. `filler_word_count` = count of regex matches against a fixed filler-word list (um, uh, like, you know, actually, basically, so…) in the transcript.
3. Store both against the `metrics` row for this session.
4. This step has no dependency on 3.4 or 3.5 and can run in parallel with them — it only needs the transcript.

**Output**
- `metrics.wpm`, `metrics.filler_word_count`

**Error Cases**
| Case | System response |
|---|---|
| Transcript is empty/near-empty (e.g., near-silent recording) | `wpm` computes to near-zero rather than dividing by zero — guard against zero-duration edge case explicitly |
| Filler-word list produces false positives (e.g., "actually" used validly) | Not correctable at runtime — flagged as an accepted trade-off of a regex-based approach, not an error state |

**Future Improvements**
- Context-aware filler detection (avoid flagging valid uses of ambiguous words)
- Pause-frequency and average-pause-length as an additional cheap metric (mentioned as a target in Build Map §7 but not scoped into the MVP metrics list in §2 — flagged inconsistency between those two sections)

```
transcript ready
  ──→ [compute WPM]           (pure arithmetic)
  ──→ [compute filler count]  (regex match)
        ──→ store to `metrics` row
```

---

### 3.4 Neutral Analysis (Clarity & Confidence Scoring)

**Purpose**
The one non-persona AI scoring call — an objective baseline the personas' more colorful reactions sit alongside. Deliberately scores only the two dimensions that require judgment rather than arithmetic (Prompt Library §2).

**Input**
- `transcript`, `context_type`, `wpm`, `filler_count`, `duration_seconds`

**Processing**
1. Call the LLM with the Neutral Analysis system prompt (Prompt Library §2) — explicitly instructed to be objective, not encouraging, and to output only the specified JSON.
2. Parse response into `{ clarity: {score, justification}, confidence: {score, justification} }`.
3. Store against `metrics.clarity_score`, `metrics.confidence_score`.
4. Runs in parallel with 3.3 and independently of the persona calls (3.5) — all three consume the same transcript but don't depend on each other.

**Output**
- `metrics.clarity_score`, `metrics.confidence_score`, plus one-line justifications for each (surfaced in the Report's metrics row)

**Error Cases**
| Case | System response |
|---|---|
| LLM call fails/times out | Treated as a Transcription-tier processing failure — flips `status → failed`, since without this call the Report's metrics row is incomplete; Retry re-runs the failed step |
| LLM returns malformed JSON | Parse failure → same failure handling as above; never surface unparsed text to the user |
| LLM returns a score outside 1–10 | Clamp to range defensively rather than displaying an out-of-bounds number |

**Future Improvements**
- Additional neutral dimensions (e.g., structure, pacing-as-judged-not-computed) as separate opt-in metrics
- Confidence-interval or consistency checking by sampling the call twice and flagging large divergence

```
transcript ready
  ──→ [Neutral Analysis LLM call] ──→ "Analyzing tone…" (Processing Screen)
        ├─→ success ──→ clarity + confidence stored
        └─→ failure ──→ status: failed ──→ Processing Error state
```

---

### 3.5 AI-Generated Persona Feedback

**Purpose**
The core differentiator of the entire product — simulates how N different audience types would react to the same communication sample, each with a distinct voice, focus, and score.

**Input**
- `transcript`, `context_type`, `wpm`, `filler_count`, `duration_seconds`
- The list of 2–4 `persona_types` selected in 2.4

**Processing**
1. For each selected persona, call the LLM once, in parallel, using that persona's system prompt (Prompt Library §1.1–1.7) with the shared user-message template.
2. Each call is instructed to respond with only JSON: `{ persona, feedback, score, focus_area }`.
3. Processing Screen cycles status text per persona in flight: "Getting {persona}'s take…"
4. As each call resolves, store its result to `persona_feedback` (one row per persona per session).
5. This step tolerates **partial failure**: if some persona calls fail while others succeed, the session still proceeds to `done` rather than failing entirely (see Error Cases).

**Output**
- N `persona_feedback` rows (`persona_type, feedback_text, score`), one per successfully-completed persona call

**Error Cases**
| Case | System response |
|---|---|
| One or more (not all) persona calls fail | Session still reaches `status: done`. Report renders the personas that succeeded normally; failed ones show a "Retry this perspective" chip instead of blocking the whole report — this is an explicit architecture decision (App Flow §11 row 5): failing the entire report over one bad call would waste a successful transcription and the other successful analyses |
| All persona calls fail | Treated as a full processing failure → `status: failed` → standard Processing Error state |
| Malformed JSON from one persona | That persona is treated as a failed call for retry purposes; others unaffected |

**Future Improvements**
- Custom/unlockable personas (V2, per Build Map §2)
- Per-persona retry that re-uses the same transcript without re-running transcription (already implied by the partial-failure design — worth making explicit in engineering scope)

```
transcript + metrics ready
  ──→ for each persona in [selected personas] (parallel):
        [Persona LLM call] ──→ "Getting {persona}'s take…"
          ├─→ success ──→ persona_feedback row stored
          └─→ failure ──→ marked failed, others unaffected
  ──→ (all failed)      ──→ status: failed ──→ Processing Error state
  └─→ (≥1 succeeded)     ──→ continue to 3.6
```

---

### 3.6 Overall Score, Summary Verdict & Improvement Suggestions

**Purpose**
Synthesizes everything the analysis pipeline produced into the three things the Report's header and insights section actually show: one overall number, one plain-language verdict, and a short actionable list — none of which are raw model output on their own.

**Input**
- `metrics.clarity_score`, `metrics.confidence_score`
- All successful `persona_feedback.score` values
- Full `persona_feedback` and neutral-analysis JSON (for the two LLM calls in this step)
- `context_type`

**Processing**
1. **Overall score** — computed in code, *not* by an LLM (Prompt Library §2's explicit rule: keep every number that must be consistent session-to-session out of model hands): average of `clarity_score`, `confidence_score`, and the mean of all successful persona scores.
2. **Overall Summary call** — LLM call (Prompt Library §3) given the *already-computed* overall score, persona feedback, and neutral analysis; asked only to write a one-line verdict + top strength + top improvement area, never to re-derive the number itself.
3. **Improvement Suggestions call** — separate LLM call (Prompt Library §4) given transcript, metrics, and persona feedback; returns 3–5 prioritized, concrete suggestions.
4. On completion of all of 3.2–3.6, flip `sessions.status → done` and auto-advance to the Report Screen.

**Output**
- `overall_score` (numeric, code-derived)
- `verdict`, `top_strength`, `top_improvement_area` (LLM-derived narrative)
- `suggestions[]` (LLM-derived, each with action/reason/priority)
- `sessions.status = done`

**Error Cases**
| Case | System response |
|---|---|
| Overall Summary call fails | Report still renders with the computed overall score and raw persona/metric data; the narrative verdict area shows a lighter fallback (e.g., just the number, no line of prose) rather than blocking the report — consistent with the partial-failure philosophy already established in 3.5 |
| Improvement Suggestions call fails | Same treatment — suggestions section omitted or shows a "Couldn't generate suggestions — try again" affordance rather than blocking the report |
| Overall score computation has zero valid persona scores (all personas failed AND this is somehow still reached) | Should not occur given 3.5's all-failed path already routes to `status: failed` before this step runs — included here as a consistency check, not a live case |

**Future Improvements**
- Let the user weight which dimensions (clarity vs. confidence vs. persona average) count most toward their personal overall score
- Historical-comparison language baked into the verdict itself (e.g., "your strongest session yet") once enough session history exists

```
metrics + neutral analysis + persona feedback all resolved (partial ok)
  ──→ [compute overall_score]  (code, not LLM)
  ──→ [Overall Summary LLM call]        ──→ verdict / top_strength / top_improvement_area
  ──→ [Improvement Suggestions LLM call] ──→ suggestions[]
  ──→ status: done ──→ auto-advance to [Report Screen]
```

---

## SYSTEM 4 — Report Delivery

### 4.1 Report Screen Rendering

**Purpose**
Where all the value generated by System 3 is actually delivered to the user — the screen the Build Map explicitly calls out as deserving the most design effort.

**Input**
- A `sessions` row with `status = done`
- Its associated `metrics`, `persona_feedback[]`, `overall_score`, `verdict`, `suggestions[]`

**Processing**
1. Render header: overall score (hero number, counts up 0→score on load) + one-line verdict.
2. Render swipeable persona cards (avatar/initials, role, 2–3 line feedback, score chip); tapping a card expands it inline in place (architecture decision, App Flow §6 — consistent with the design system's two-elevation-level rule; a modal is the fallback only if inline proves too cramped).
3. Render metrics row (WPM, filler count, clarity, confidence) as MetricRing/MetricBar components.
4. Render transcript accordion, collapsed by default (see 4.2).
5. Conditionally render "Compare to last session" (see 4.3).
6. Render "Suggested next action" from the Improvement Suggestions output.
7. Footer CTAs: "Record again" → new session (2.1); "Try a different persona" → back to picker with file retained, if the source docs support re-analysis without re-recording (**flagged gap** — not explicitly specified whether re-picking personas re-uses the existing transcript or requires a new capture; recommended: re-use transcript, skip re-transcription).

**Output**
- A fully rendered report; session is now visible in History and reflected in the Progress chart

**Error Cases**
| Case | System response |
|---|---|
| One or more persona cards represent a failed call (per 3.5) | That card shows a "Retry this perspective" chip instead of feedback text/score; retry re-runs only that one persona call, transcript/metrics untouched |
| Overall Summary/Suggestions missing (per 3.6) | Corresponding section shows a lightweight fallback rather than blank space or an error banner |

**Future Improvements**
- Exportable/printable report format for coaching or portfolio use
- Annotated audio playback synced to transcript highlights

```
sessions.status: done
  ──→ [Report Screen]
        ├─→ swipe/tap persona card ──→ expands in place (inline, not a new screen)
        ├─→ tap "View transcript" ──→ accordion expands in place (see 4.2)
        ├─→ (prior session in same context exists) ──→ "Compare to last session" shown (see 4.3)
        ├─→ tap "Share analysis" ──→ native share sheet (external)
        ├─→ tap "Record again" ──→ [Record Screen] (new session)
        └─→ tap back/Home ──→ [Home] (session saved into History + Progress)
```

---

### 4.2 Transcript View with Highlights

**Purpose**
Lets the user see exactly what they said, with filler words and other flagged moments highlighted inline — grounds the AI's feedback in the user's own words rather than asking them to trust an abstract score.

**Input**
- `sessions.transcript`
- `metrics.filler_word_count` (and the underlying matched positions)

**Processing**
1. On "View transcript" tap, expand the accordion in place (not a navigation).
2. Render full transcript text.
3. Highlight filler words inline using the regex match positions from 3.3.
4. (If scoped) highlight "strong lines" or "rushed sections" per Build Map §3's Report screen spec — **flagged gap:** the source docs name this capability but the Prompt Library and data model don't define how "strong line" or "rushed section" are computed or scored; recommended as a follow-up definition before engineering, not fabricated here.

**Output**
- An in-place expanded transcript view; no new persisted state

**Error Cases**
| Case | System response |
|---|---|
| Transcript is unusually long | Consider virtualized/lazy rendering rather than a UI concern silently ignored — flagged for engineering, not a user-facing error |

**Future Improvements**
- Tap a highlighted filler word to jump to that moment in audio playback (requires audio-transcript time alignment, not currently scoped)
- Precise definition and scoring logic for "strong lines" / "rushed sections"

```
[Report Screen] ──→ tap "View transcript"
  ──→ accordion expands in place
        ──→ render transcript, filler words highlighted inline
  ──→ tap again ──→ accordion collapses
```

---

### 4.3 Compare to Last Session

**Purpose**
Delivers the product's growth narrative at the moment of highest engagement (right after a fresh result) rather than making the user separately visit Progress to see change over time.

**Input**
- Current session's `context_type` and scores
- The user's most recent prior session with the **same** `context_type`, if one exists

**Processing**
1. On Report load, query for a prior session matching `context_type`.
2. Branch:
   - Exists → show the "Compare to last session" button
   - Does not exist → omit the button entirely (not shown disabled — not shown at all)
3. On tap, re-render the report in a comparison state (score deltas, e.g., "+0.6 clarity vs. last time") rather than navigating away.

**Output**
- An in-place comparison view layered onto the existing Report Screen

**Error Cases**
| Case | System response |
|---|---|
| Prior session's data is somehow incomplete (e.g., failed personas) | Compare only the metrics both sessions actually have; don't compute a delta against missing data |

**Future Improvements**
- Compare against a chosen session, not just the immediately previous one in that context
- Multi-session trend line (small inline sparkline) rather than only a two-point comparison

```
[Report Screen] loads
  ──→ query: prior session, same context_type
        ├─→ found ──→ show "Compare to last session"
        │     ──→ tap ──→ report re-renders with score deltas (in place)
        └─→ not found ──→ button not rendered
```

---

## SYSTEM 5 — Retention Loop

### 5.1 Session History

**Purpose**
Makes the product feel like an accumulating record rather than a one-off tool — every session is preserved and revisitable, which is what makes "growth over time" credible.

**Input**
- All of the current user's `sessions` rows

**Processing**
1. List sessions, most recent first, each as a SessionCard (thumbnail, context tag, date, score).
2. Support filtering by context chip — re-filters the list in place, no re-fetch required if data is already loaded client-side.
3. Tapping a card reopens the Report Screen (4.1) for that session — this is a re-entry into the same screen/state, not a separate "history detail" screen (App Flow §7 explicitly treats these as the same screen).

**Output**
- A filtered/browsable list; navigation into any past Report

**Error Cases**
| Case | System response |
|---|---|
| Zero sessions exist | Empty state: "Record your first session" + CTA → Record Screen |
| A listed session has `status = failed` | Should not normally appear in History (failed sessions never reached `done`) — **flagged gap:** the App Flow/Build Map don't specify whether failed sessions are shown (e.g., as a "retry" row) or hidden entirely. Recommended: show them with a distinct "Failed — tap to retry" state rather than silently dropping user data. |

**Future Improvements**
- Search within transcripts across sessions
- Bulk actions (delete multiple, export multiple)

```
[Tab bar] ──→ History
  ──→ [History Screen]
        ├─→ filter by context chip ──→ list re-filters in place
        ├─→ tap session card ──→ [Report Screen] reopened
        └─→ (zero sessions) ──→ Empty state ──→ CTA ──→ [Record Screen]
```

---

### 5.2 Progress / Growth Chart

**Purpose**
Delivers the "long-term memory" promise cheaply — a simple score-over-time chart that makes incremental improvement visible, which is the core retention hook (Build Map §2).

**Input**
- All `metrics` rows (and/or `overall_score` per session) for the current user, across sessions, ordered by date

**Processing**
1. Require at least 2 completed sessions to show a meaningful chart; otherwise show the empty state.
2. Render one metric at a time (line chart) — user switches which metric (clarity, confidence, WPM, filler count, or overall score) via a selector.
3. Compute and display milestone callouts (e.g., "+23% clarity vs. two months ago") by comparing current values against a past window.

**Output**
- A rendered growth timeline and a milestone list

**Error Cases**
| Case | System response |
|---|---|
| Fewer than 2 sessions exist | Empty state: "Complete two sessions to see your growth" |
| Sessions exist but are sparse/irregular in timing | Chart still renders on actual session dates (not interpolated) — avoids implying data that doesn't exist |

**Future Improvements**
- Per-context progress (e.g., "your Pitch clarity" vs. "your Interview clarity" as separate trend lines)
- Goal-linked progress (tie back to the Goal Picker's initial selection)

```
[Tab bar] ──→ Progress
  ──→ [Progress Screen]
        ├─→ (< 2 sessions) ──→ Empty state: "Complete two sessions to see your growth"
        └─→ (≥ 2 sessions)
              ├─→ switch metric ──→ chart redraws for chosen metric
              └─→ milestone list rendered
```

---

### 5.3 Next Practice Recommendation

**Purpose**
Closes the loop by telling the user exactly what to do next, rather than leaving them to decide — reduces the friction between "saw my result" and "started another session."

**Input**
- The most recent session's weakest score (persona or metric) and its value
- `context_type` of that session
- Optional: a condensed summary of the last ~3 sessions

**Processing**
1. Identify the weakest-scoring element from the most recent completed session.
2. Call the LLM with the Next Practice Recommendation prompt (Prompt Library §5), which picks whichever persona/context would most directly address that weak area.
3. Render as a "Next step" card on Home and on the Report Screen footer, with a CTA button labeled from the model's `cta_label` output.
4. Tapping the CTA pre-fills the Context + Persona Picker with the recommended context/persona rather than making the user re-select from scratch.

**Output**
- A single recommended `(persona, context, reason, cta_label)` tuple, surfaced in two places (Home, Report)

**Error Cases**
| Case | System response |
|---|---|
| LLM call fails | Home/Report fall back to a generic, non-personalized suggestion (e.g., "Try another session") rather than showing nothing or an error in a low-stakes, secondary UI element |
| No prior sessions exist yet | Recommendation module doesn't run at all — Home shows its first-session empty-state CTA instead (5.1's empty state takes priority) |

**Future Improvements**
- Weight recommendations against the user's original onboarding goal (1.2), not just the single most recent session
- Rotate recommendation reasoning style (avoid the card feeling repetitive across visits)

```
most recent session done
  ──→ identify weakest persona/metric
  ──→ [Next Practice Recommendation LLM call]
        ├─→ success ──→ render "Next step" card (Home + Report)
        │     ──→ tap CTA ──→ [Context + Persona Picker] pre-filled
        └─→ failure ──→ fallback generic CTA shown
```

---

## SYSTEM 6 — Account & Monetization

### 6.1 Subscription / Paywall

**Purpose**
Monetization gate and upgrade path — surfaced both proactively (Settings) and reactively (hitting the free-tier session limit), always returning the user to wherever they came from.

**Input**
- Current plan (`free` / `pro`)
- Entry point (Settings vs. session-limit guardrail)

**Processing**
1. Render free-vs-pro comparison and an "Upgrade to Pro" CTA.
2. On tap, open the native payment sheet (outside the app).
3. On payment success: update `users.plan = pro`; return to whichever screen launched the Paywall (not a fixed destination — App Flow §9 is explicit on this).
4. On payment failure: show Payment Error state with Retry or Cancel, remaining on/returning to the Paywall.

**Output**
- Updated `users.plan`, or an unchanged plan with the user routed back to their origin screen

**Error Cases**
| Case | System response |
|---|---|
| Payment sheet declines | Payment Error state, Retry or Cancel — plan unchanged either way |
| User backs out without completing payment | Plan unchanged, silent return to origin screen (not treated as an error) |

**Future Improvements**
- Tiered plans (not just free/pro) if usage data supports it
- Free trial period rather than a hard session-count wall

```
Entry points: [Settings → "Subscription"]  OR  [Analyze tap, limit reached]
  ──→ [Paywall Screen]
        ├─→ tap "Upgrade to Pro" ──→ native payment sheet (external)
        │     ├─→ succeeds ──→ plan updated ──→ back to origin screen
        │     └─→ fails ──→ Payment Error state ──→ Retry or Cancel
        └─→ tap "Not now"/back ──→ return to origin screen, plan unchanged
```

---

### 6.2 Settings — Profile, Notifications, Privacy

**Purpose**
Standard account-management surface — lets the user correct their identity data, control what the app contacts them about, and exercise data deletion rights.

**Input**
- Current profile fields, notification toggle states
- User's delete/logout intent

**Processing (three sub-flows under one screen)**
1. **Profile Edit** — open sub-screen, edit fields, Save → persist → return to Settings.
2. **Notification Preferences** — toggle switches auto-save on change (no separate Save step) → return to Settings.
3. **Privacy → Delete my data** — confirmation dialog required before any destructive action:
   - Confirm → delete user's data → log out → route to Login Screen
   - Cancel → return to Privacy Screen, nothing changed
4. **Log out** — confirmation dialog:
   - Confirm → route to Login Screen
   - Cancel → stay on Settings

**Output**
- Updated `users` record (profile fields), updated notification preferences, or a fully deleted account (terminal state)

**Error Cases**
| Case | System response |
|---|---|
| Profile save fails (network) | Inline error, fields remain editable, nothing partially saved |
| Delete-my-data confirmed but deletion fails server-side | Should not silently claim success — user should see an error and remain logged in rather than being logged out of an account whose data wasn't actually deleted (**flagged gap**: source docs don't specify this failure path; recommended above as the safe default) |

**Future Improvements**
- Granular notification categories (e.g., separate toggles for "new milestone" vs. "inactivity nudge") rather than one blanket toggle
- Data export (download my data) alongside delete, for users who want a copy before leaving

```
[Tab bar] ──→ Profile ──→ [Settings Screen]
  ├─→ "Profile" ──→ [Profile Edit] ──→ Save ──→ back to Settings
  ├─→ "Notifications" ──→ [Notification Preferences] ──→ toggle (auto-saves) ──→ back
  ├─→ "Subscription" ──→ see 6.1
  ├─→ "Privacy" ──→ [Privacy Screen] ──→ "Delete my data"
  │     ──→ Confirm dialog
  │           ├─→ Confirm ──→ data deleted ──→ logged out ──→ [Login Screen]
  │           └─→ Cancel ──→ back to [Privacy Screen]
  └─→ "Log out" ──→ Confirm dialog
        ├─→ Confirm ──→ [Login Screen]
        └─→ Cancel ──→ stay on [Settings Screen]
```

---

## V2 FEATURES (out of MVP scope — included per Build Map §2 for completeness)

### V2.1 Practice Arena

**Purpose**
Moves from passive analysis (record → get feedback) to active, real-time simulation — practicing against a persona reacting live, rather than only reviewing a past take.

**Input**
- Selected practice mode (Interview / Pitch / Debate / Teaching)
- Live audio/video stream during the session

**Processing**
1. User picks a mode from the Practice Mode Picker.
2. Enters the Live Simulator Screen — a persona reacts in real time (mechanism not specified in source docs beyond this description).
3. On session end, results feed into the same Report Screen (4.1) used by the standard flow — deliberate reuse, not a parallel reporting system.

**Output**
- A session record equivalent to a standard analyzed session, viewable through the same Report/History/Progress surfaces

**Error Cases**
- Not specified in source docs — this entire feature is explicitly deferred; error handling should be designed alongside the real-time architecture when V2 is scoped, not guessed at here.

**Future Improvements**
- This *is* the future improvement relative to MVP — further out: multiplayer practice (peer-reviewed sessions), branching simulated dialogue rather than one-way reaction

```
[Tab bar] ──→ Practice
  ──→ [Practice Mode Picker] (Interview / Pitch / Debate / Teaching)
  ──→ [Live Simulator Screen] ──→ session ends ──→ [Report Screen] (reused)
```

---

### V2.2 AI Coach Chat

**Purpose**
A persistent, conversational coach that references session history over time, distinct from the per-session personas — a long-term relationship layer on top of one-off analysis.

**Input**
- Condensed summary of session history (not full transcripts, to keep context manageable per Prompt Library §6)
- User's chat message

**Processing**
1. User sends a message in the AI Coach Chat interface.
2. System call uses the Coach system prompt (Prompt Library §6) — conversational, plain-text output, not JSON.
3. If a tappable action should accompany a reply (e.g., "Start practice" button), a **second, silent** structured call reuses the Next Practice Recommendation prompt (5.3) rather than asking the Coach to output mixed text-plus-JSON — explicitly called out in the Prompt Library as unreliable to parse if combined.

**Output**
- Conversational text response, optionally paired with a recommendation action

**Error Cases**
| Case | System response |
|---|---|
| Coach call fails | Standard chat-failure UX (retry send) — not otherwise specified |
| User asks something outside coaching scope | Model is instructed to redirect gently back to coaching rather than refuse outright |

**Future Improvements**
- The Build Map explicitly flags that AI Coach's internal navigation beyond the chat entry point isn't yet designed — open scope for a future design pass, not fabricated here.

```
[Tab bar] ──→ Insights/Coach
  ──→ [AI Coach Chat]
        ──→ user sends message
              ──→ [Coach LLM call] ──→ conversational reply
                    └─→ (action-worthy) ──→ silent [Next Practice Recommendation call] ──→ CTA button attached
```

---

### V2.3 Push Notification / Nudge Copy Generation

**Purpose**
Generates coach-voiced, specific push notification text (never a generic "come back" nag) to pull inactive or improving users back into the loop.

**Input**
- Trigger type (e.g., "3 days inactive," "improved score," "unfinished session")
- A relevant concrete detail to reference, if available

**Processing**
1. On a defined trigger firing (scheduling/trigger logic itself is a backend concern, not specified here), call the Nudge Copy prompt (Prompt Library §7).
2. Constraint enforced in the prompt itself: under 15 words, no exclamation marks, no emoji.
3. Dispatch as a push notification via the platform's notification service (outside the app's own logic).

**Output**
- A single notification string, sent to the user's device

**Error Cases**
| Case | System response |
|---|---|
| Generation call fails | Fall back to a pre-written generic (but still non-nag) template rather than skipping the notification silently or sending a raw error |

**Future Improvements**
- Per-user notification frequency capping/preferences (ties into 6.2's notification settings, currently only a blanket toggle)
- A/B testing nudge phrasing against actual re-engagement rate

```
trigger fires (e.g., 3 days inactive)
  ──→ [Nudge Copy LLM call]
        ├─→ success ──→ dispatch push notification
        └─→ failure ──→ dispatch generic fallback template
```

---

## Appendix — Cross-Cutting Architecture Notes

These apply to every feature in Systems 3–5 and aren't repeated per-entry:

- **All AI calls happen server-side.** No API key, prompt, or raw model call is ever exposed to the frontend (Build Map §9). The frontend only ever sees the parsed, structured result.
- **Every LLM call in this product returns structured JSON only**, except the AI Coach (V2.2), which is explicitly conversational. This isn't a style choice — it's what makes the Report Screen renderable without regex-scraping prose.
- **Numbers that must stay consistent across sessions are computed in code, never by an LLM**: WPM, filler count, and the overall score. Only clarity, confidence, persona scores, and narrative text come from model calls, where judgment (not arithmetic) is actually needed.
- **Partial failure is a first-class state, not an edge case.** Both persona feedback (3.5) and the summary/suggestions calls (3.6) are designed to degrade gracefully — a report with 3 of 4 personas is still a complete, valuable delivery, not a failed one.
- **The `sessions.status` state machine is the backbone of the whole pipeline:**
  ```
  uploaded ──→ processing ──→ done
                    └───────→ failed ──(user retries)──→ processing
  ```
  No session ever skips `processing`, even on a fast analysis — the staged loading text is itself part of the product's perceived intelligence (Build Map §15), not just a technical necessity.

---

## Appendix — Flagged Gaps (not fabricated, explicitly called out)

For traceability, every point in this document where the source docs didn't fully specify behavior is listed here rather than left implicit:

1. Password reset flow — not specified anywhere in the source set (1.1).
2. Whether the Goal Picker's selection is stored in a dedicated data-model field — not in the current schema (1.2).
3. Handling of a silent/unintelligible recording at the transcription step — no specific UX defined beyond the generic processing error (3.2).
4. Whether "strong lines" / "rushed sections" highlighting in the transcript view has a defined computation method — named as a feature but not specified how it's derived (4.2).
5. Whether re-picking personas after a completed session re-uses the existing transcript or requires a fresh recording (4.1).
6. Whether failed sessions (status: failed) appear in History at all, and if so, how (5.1).
7. Server-side failure handling for account deletion specifically (6.2).
8. Practice Arena's real-time simulation mechanism and error handling — deferred entirely, by design, to V2 scoping (V2.1).
9. Push notification trigger/scheduling logic itself (as opposed to the copy-generation call) — not specified (V2.3).

None of these gaps block MVP (Phase 1, per Build Map §8) — they cluster around V2 features, edge-case error handling, and post-MVP polish, consistent with the Build Map's own phasing.
