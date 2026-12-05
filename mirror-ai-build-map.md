# Mirror AI — Build Map
*"See Yourself Through Every Perspective"*

A practical, developer-ready map: what screens, features, and pieces this needs — sized for a college project, not a company.

---

## 1. The One Loop Everything Is Built Around

```
Record/Upload → Pick Context → Pick Personas → AI Processes → Get Persona Report → Track Growth
```

Every screen in this app exists to serve one step of that loop. If a screen doesn't serve the loop, cut it.

---

## 2. MVP Feature List (what you actually build first)

| Feature | Why it's MVP |
|---|---|
| Sign up / Login | Table stakes |
| Record or upload audio/video | Core input |
| Speech-to-text transcript | Needed for everything downstream |
| Context selection (interview, pitch, lecture, meeting, etc.) | Shapes which personas make sense |
| Persona selection (3–5 built-in personas) | The core differentiator |
| AI-generated persona feedback | The core differentiator |
| Basic metrics: speaking pace (WPM), filler word count, clarity/confidence score | Cheap to compute, high perceived value |
| Report screen | Where the value is delivered |
| Session history | Makes it feel like a product, not a one-off tool |
| Simple growth chart (score over time) | Delivers the "long-term memory" promise cheaply |

**Cut from MVP, add later (V2):**
- Real video analysis (eye contact, posture, body language) — needs a CV pipeline (e.g. MediaPipe), meaningfully more engineering than the rest of the app combined
- Practice Arena simulators (interview/pitch/debate simulator)
- Weekly goals, streaks, achievements
- AI Coach chat
- Custom/unlockable personas

**V3 / stretch (mention, don't build):**
- Enterprise/school accounts, live-meeting integration, team dashboards

---

## 3. Screen Inventory

**Onboarding**
- Splash
- Sign up / Login
- "What do you want to improve?" (goal picker — interviews, pitches, teaching, etc.)

**Home / Dashboard**
- Greeting + streak
- "Start New Session" CTA (primary action, always visible)
- Growth snapshot chart
- Recent sessions (horizontal cards)
- Suggested focus area ("You still rush your intros — try again?")

**Record / Upload Flow**
- Record screen (mic/camera, waveform, timer)
- Upload screen (file picker)
- Context picker (interview / pitch / lecture / meeting / podcast / custom)
- Persona picker (choose 2–4 personas to simulate)
- Processing / loading screen

**Report (the core screen — spend most of your design effort here)**
- Overall summary card (one-line verdict + overall score)
- Persona cards, swipeable — avatar, role, 2–3 line take, mini score
- Metrics breakdown (pace, filler words, clarity, confidence — bars/rings, not just numbers)
- Transcript view with highlighted moments (filler words, strong lines, rushed sections)
- "Compare to last session" button
- Suggested next action ("Try this again focusing on pacing")

**History**
- Session list (filter by context)
- Session detail (reopens the report)

**Progress**
- Growth timeline (line chart per metric)
- Milestones ("+23% clarity vs. 2 months ago")

**Practice Arena** *(V2)*
- Mode picker (Interview / Pitch / Debate / Teaching)
- Live simulator screen with a persona reacting in real time

**AI Coach** *(V2)*
- Simple chat interface, references your session history

**Settings**
- Profile
- Notification preferences
- Subscription / upgrade
- Privacy / delete data

**Paywall**
- Free vs. Pro comparison, upgrade CTA

---

## 4. Navigation Structure

Bottom tab bar (mobile) or left sidebar (web), 5 items max:

```
Home  |  Record (center, prominent)  |  Progress  |  Practice  |  Profile
```

Everything else (report detail, persona picker, settings sub-pages) is a pushed screen or modal — not in the tab bar.

---

## 5. Component Library (build these once, reuse everywhere)

- **PersonaCard** — avatar, name/role, feedback text, score chip
- **MetricRing / MetricBar** — for pace, clarity, confidence
- **ScoreBadge** — small colored pill (e.g., "82 · Strong")
- **SessionCard** — thumbnail, context tag, date, score
- **GrowthChart** — line chart, one metric at a time
- **PrimaryButton / SecondaryButton / GhostButton**
- **BottomSheet / Modal** — for persona picker, context picker
- **TabBar**
- **EmptyState** — illustration + one-line prompt ("No sessions yet — record your first one")
- **ProcessingState** — animated, tells the user what's happening ("Analyzing tone…", "Simulating investor perspective…")
- **Toast** — for save confirmations, errors

---

## 6. Visual Direction (per your own brief)

- Neutral dark or off-white base, **one** accent color — not five
- Generous whitespace, no dashboard clutter
- Clean sans-serif (Inter, Satoshi, or similar)
- Cards with soft borders, not heavy shadows or gradients
- Motion: subtle, purposeful (report cards fade/slide in) — never decorative

---

## 7. How to Actually Build the "Audience Simulation" (the hard part, made easy)

You don't need a computer-vision pipeline to deliver the core magic:

1. Transcribe the recording (any speech-to-text API/model).
2. Compute cheap objective metrics from the transcript + audio: words-per-minute, filler word count, pause frequency.
3. For each selected persona, send the transcript + metrics + a **persona system prompt** ("You are a skeptical investor. React to this pitch transcript in 2–3 sentences, then give a 1–10 score.") to an LLM.
4. Render each response as a PersonaCard.

This gets you 90% of the perceived value with none of the video-AI complexity. Real eye-contact/body-language analysis (via something like MediaPipe) is a legitimate V2 addition once the core loop works.

---

## 8. Suggested Build Order

**Phase 1 — Core loop:** auth → record/upload → transcript → persona feedback → report screen. Ship this first; it's the whole product in miniature.

**Phase 2 — Retention loop:** session history, growth chart, dashboard.

**Phase 3 — Depth/polish:** practice arena, AI coach, achievements, richer metrics.

Everything past Phase 1 is optional for a college project — Phase 1 alone is a complete, demoable product.

---

## 9. Tech Stack (pick one path)

**Fastest path (recommended for a college timeline):**
- Frontend: React (web) + Tailwind CSS — skip native mobile, ship a responsive web app
- Backend/DB/Auth/Storage: Supabase or Firebase — gives you auth, a database, and file storage with almost no backend code
- Speech-to-text: Whisper API (OpenAI) or AssemblyAI
- Persona feedback: Claude or GPT API, called from a serverless function
- Charts: Recharts

**More "standard" path (if you want a real backend to show engineering depth):**
- Frontend: React + Tailwind
- Backend: Node.js + Express, or Python FastAPI
- Database: PostgreSQL
- File storage: S3 (or equivalent)
- Same STT + LLM choices as above

Either way, the AI calls (STT, persona feedback) should happen server-side — never expose API keys in the frontend.

---

## 10. Data Model

```
users
  id, name, email, created_at, plan (free/pro)

sessions
  id, user_id, context_type (interview/pitch/lecture/meeting/podcast),
  recording_url, transcript, duration_seconds,
  status (uploaded/processing/done/failed), created_at

metrics
  session_id, wpm, filler_word_count, clarity_score, confidence_score

persona_feedback
  id, session_id, persona_type (teacher/investor/hr/friend/ceo/...),
  feedback_text, score
```

That's the whole MVP schema. Don't add goals/achievements/streaks tables until Phase 3 — they're easy to bolt on later and not worth designing now.

---

## 11. API Endpoints (MVP)

```
POST   /auth/signup
POST   /auth/login

POST   /sessions                → create session, upload recording, returns session_id
GET    /sessions                → list user's sessions
GET    /sessions/:id            → full report (transcript, metrics, persona feedback)
POST   /sessions/:id/process    → trigger STT + persona analysis (or auto-trigger on upload)

GET    /progress                → aggregated metrics over time, for the growth chart
```

`POST /sessions/:id/process` is the one doing real work: transcribe → compute metrics → call the LLM once per persona → save results → flip status to `done`.

---

## 12. Persona Prompts (copy-paste starting point)

Keep one system prompt per persona, store as plain text/config, not hardcoded per-request:

```
TEACHER:
"You are a supportive but honest teacher evaluating a student's
explanation. React in 2–3 sentences to how clearly they explained
their topic and whether a student would understand it. End with a
score from 1–10."

INVESTOR:
"You are a busy, skeptical investor listening to a pitch. React in
2–3 sentences focused on whether the business opportunity and ask
were clear. End with a score from 1–10."

HR:
"You are an HR interviewer evaluating a candidate's answer. React in
2–3 sentences on confidence, clarity, and professionalism. End with
a score from 1–10."

FRIEND:
"You are a supportive close friend, casual and honest. React in 2–3
sentences on how natural and authentic they sounded. End with a
score from 1–10."
```

Call pattern: `system = persona_prompt`, `user = transcript + " (WPM: {wpm}, filler words: {count})"`. Ask for a small JSON output (`{ "feedback": "...", "score": 7 }`) so the app can parse it directly instead of regex-scraping prose.

---

## 13. Metric Calculation (no ML training needed)

- **WPM** = `word_count / (duration_seconds / 60)` — pure math, no API call.
- **Filler word count** = count matches of a small regex list (`um, uh, like, you know, actually, basically, so...`) against the transcript.
- **Clarity / Confidence score** = don't build a model for this — ask the LLM for it directly as part of one combined "overall assessment" call (separate from the persona calls), giving it the transcript + WPM + filler count and asking for two 1–10 scores with one-line justifications each. This is the same trick as the personas, just with a neutral system prompt instead of a persona one.

This keeps the entire "analysis engine" to: 1 transcription call + 1 scoring call + N persona calls. No CV, no custom ML.

---

## 14. Key Screens, Element by Element

**Record Screen**
- Waveform/timer while recording
- Record / Pause / Stop buttons
- "Upload instead" link
- Preview + re-record option before submitting
- Duration limit warning (keep it short, e.g. 3 min max, to control STT/LLM cost)

**Context + Persona Picker (can be one screen)**
- Context chips: Interview / Pitch / Lecture / Meeting / Podcast / Custom
- Persona checkboxes (2–4 selectable), each with a one-line description under the name
- "Analyze" primary button (disabled until context + ≥1 persona chosen)

**Report Screen**
- Header: overall score + one-line verdict
- Horizontally swipeable persona cards
- Metrics row: WPM, filler count, clarity, confidence (as MetricRing components)
- Transcript accordion, filler words highlighted inline
- "Compare to last session" (only shown if a prior session in the same context exists)
- Footer CTA: "Record again" / "Try a different persona"

---

## 15. Empty / Loading / Error States (don't skip these — they're most of a portfolio-worthy UI)

- **Empty:** no sessions yet → illustration + "Record your first session" CTA on Home and History
- **Loading:** processing screen with rotating status text ("Transcribing…" → "Analyzing tone…" → "Getting investor's take…") — even fake sequential timing reads as more intelligent than a spinner
- **Error:** upload failed / STT failed / LLM call failed → one retry button, plain language, never a raw error code

---

## 16. Suggested Folder Structure (fastest-path stack)

```
/frontend
  /src
    /components   (PersonaCard, MetricRing, SessionCard, etc.)
    /screens      (Home, Record, PersonaPicker, Report, History, Progress, Settings)
    /lib          (api client, supabase client)
    /hooks
/backend (only if using the "standard" path; skip if using Supabase/Firebase functions)
  /routes
  /services       (transcription.js, personaAnalysis.js, metrics.js)
  /models
```

---

## 17. Build Checklist (do these in order)

1. Set up auth + empty Home screen
2. Record/upload screen → save raw file to storage, create a `session` row
3. Wire up transcription on upload → save transcript to the session
4. Compute WPM + filler count from transcript (pure code, no API)
5. Add the neutral "clarity/confidence" LLM call → save to `metrics`
6. Add persona picker → loop through selected personas, call the LLM per persona → save to `persona_feedback`
7. Build the Report screen against real data from steps 3–6
8. Add History screen (list of past sessions → reopen report)
9. Add Progress screen (simple line chart pulling from `metrics` over time)
10. Polish: empty/loading/error states, then stop — everything else is optional

By the end of step 7 you already have a demoable product.
