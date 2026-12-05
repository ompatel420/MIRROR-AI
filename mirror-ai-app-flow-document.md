# Mirror AI — App Flow Document

Derived strictly from the **Build Map** (screens, features, data model) and the **UI/UX Design System** (states, colors, status semantics) already produced for this project. No new screens are introduced beyond what those two documents define; where a genuine gap exists, it's called out explicitly as an **architecture decision** rather than silently invented.

---

## 0. Notation

```
[Screen Name]        a screen from the Build Map's Screen Inventory
──→                  sequential step
├─→ / └─→            branch — one of several possible paths
(condition)          guard/decision that determines the branch taken
```

Screens are named exactly as in the Build Map. Where the Build Map describes something as a *section of* a screen (e.g. the transcript accordion inside the Report Screen) rather than its own screen, this document treats it as an in-screen state, not a navigation.

---

## 1. Global Structure (recap)

```
Tab bar: Home | Record (center) | Progress | Practice (V2) | Profile
```

Four entry points into a new session: the Home CTA, the tab bar's center button, "Record again" on the Report Screen, and a suggested-practice nudge on Home.

### Master map (hub and spoke)

```
[Home]  (hub — everything returns here)
 ├─→ New Session   → Recording/Upload Flow → Persona Selection Flow → Report Flow → back to [Home]
 ├─→ History        → reopens Report Flow
 ├─→ Progress       → Growth chart / milestones
 ├─→ Practice (V2)  → Practice Arena Flow → Report Flow
 └─→ Profile        → Settings Flow
```

---

## 2. Primary Flow (happy path, start to finish)

```
[Splash]
  ──→ [Sign up / Login]
        ──→ (first-time user) [Goal Picker] ──→ [Home]
        ──→ (returning user) ──────────────────→ [Home]

[Home] ──→ tap "New Session"
  ──→ [Record Screen] ──→ capture complete ──→ [Preview] ──→ "Use this take"
  ──→ [Context + Persona Picker] ──→ tap "Analyze"
  ──→ [Processing Screen] ──→ status: done
  ──→ [Report Screen]
  ──→ tap back/Home ──→ [Home]  (session now in History, chart updated)
```

That six-step loop — record, contextualize, analyze, review, return — is the entire product. Every other flow in this document either feeds into it or branches off it.

---

## 3. Recording Flow

```
[Home] ──→ tap "New Session"
  ──→ [Record Screen]
        ├─→ tap "Upload instead" ──→ see Section 4 (Upload Flow)
        ├─→ tap Record ──→ capture begins (waveform + timer visible)
        │     ├─→ duration hits the cap (3:00) ──→ auto-stop ──→ [Preview]
        │     └─→ tap Stop manually ──────────────────────────→ [Preview]
        ├─→ [Preview]
        │     ├─→ tap "Re-record" ──→ back to [Record Screen], capture reset
        │     └─→ tap "Use this take" ──→ [Context + Persona Picker] (Section 5)
        └─→ tap back/close mid-recording ──→ "Discard this recording?"
              ├─→ Confirm ──→ [Home]
              └─→ Cancel ──→ stay on [Record Screen]
```

**Permission gate:** if mic/camera access isn't yet granted, the OS permission prompt appears before capture can start. Denial routes to the Permission Error state (Section 11, row 1) rather than silently blocking the button.

> **Architecture decision (not specified in source docs):** a recording in progress is not preserved if the app is closed or backgrounded mid-capture — the user returns to a fresh Record Screen. Given the 3-minute cap, resumable drafts add real complexity for very little benefit at MVP scope.

---

## 4. Upload Flow

```
[Record Screen] ──→ tap "Upload instead"
  ──→ [Upload Screen] ──→ tap "Choose file"
  ──→ native device file picker (outside the app)
        ├─→ user cancels ──→ back to [Upload Screen], nothing changed
        └─→ user selects a file
              ├─→ invalid (wrong format / exceeds duration or size limit)
              │     ──→ inline validation message on [Upload Screen]
              │     ──→ "Choose another file" ──→ back to file picker
              └─→ valid ──→ upload progress shown
                    ├─→ upload fails (connection drop)
                    │     ──→ Upload Error state ──→ "Retry" ──→ re-attempt upload
                    └─→ upload succeeds ──→ [Context + Persona Picker] (Section 5)
```

The Upload Flow rejoins the Recording Flow at exactly the same point — the Context + Persona Picker doesn't know or care whether the source was a live recording or a file. This is deliberate: one shared downstream path, not two parallel report-generation systems.

---

## 5. Persona Selection Flow (Context + Persona Picker)

```
[Context + Persona Picker]
  Step 1 — context (single-select)
    Interview | Pitch | Lecture | Meeting | Podcast | Custom
    ──→ tap one chip

  Step 2 — personas (multi-select, 2–4)
    Teacher | Investor | HR | Friend | CEO | Beginner | General Audience
    ──→ tap 1–4 personas

  "Analyze" button
    ├─→ disabled while context is unset OR zero personas are selected
    └─→ enabled once both are set
          ──→ tap
                ├─→ (free-tier session limit reached) ──→ [Paywall Screen]
                │     ├─→ tap "Upgrade" ──→ Settings Flow, Section 9 (Subscription)
                │     └─→ tap "Not now" ──→ back to [Context + Persona Picker]
                └─→ (limit not reached) ──→ [Processing Screen] (Section 6)
```

---

## 6. Report Flow

The Build Map defines the Report as **one screen** with several internal sections, not a chain of separate screens — this flow reflects that: most interactions here are in-place state changes, not navigations.

```
[Processing Screen]
  status: uploaded ──→ "Transcribing…"
  status: processing ──→ "Analyzing tone…" ──→ "Getting {persona}'s take…" (per persona)
  status: done ──→ auto-advance to [Report Screen]
  status: failed ──→ Processing Error state (Section 11, row 4)

[Report Screen]
  ├─→ swipe persona cards ──→ tap a card ──→ card expands in place with full feedback text
  ├─→ tap "View transcript" ──→ transcript accordion expands in place (filler words highlighted)
  ├─→ tap "Compare to last session"
  │     ├─→ (prior session exists in same context) ──→ report re-renders in comparison state
  │     └─→ (no prior session in this context) ──→ button is not shown at all
  ├─→ tap "Share analysis" ──→ native share sheet (outside the app)
  ├─→ tap "Record again" ──→ [Record Screen] (Section 3, new session)
  └─→ tap back/Home ──→ [Home] (session saved into History + Progress)
```

> **Architecture decision (not specified in source docs):** tapping a persona card expands it inline rather than pushing a new screen — consistent with the design system's "flat, no unnecessary elevation" principle (max two elevation levels: page → card → modal). A modal is the fallback only if inline expansion proves too cramped on small screens.

---

## 7. History Flow

```
[Tab bar] ──→ Sessions/History
  ──→ [History Screen]
        ├─→ filter by context chip ──→ list re-filters in place
        ├─→ tap a session card ──→ [Report Screen] reopened (Section 6, same screen)
        │     └─→ tap back ──→ [History Screen]
        └─→ (zero sessions exist) ──→ Empty state: "Record your first session"
              ──→ tap CTA ──→ [Record Screen]
```

---

## 8. Progress Flow

```
[Tab bar] ──→ Progress
  ──→ [Progress Screen]
        ├─→ growth timeline chart, one metric at a time
        │     ──→ switch metric ──→ chart redraws for the chosen metric
        ├─→ milestone list (e.g. "+23% clarity vs. two months ago")
        └─→ (fewer than 2 sessions exist) ──→ Empty state: "Complete two sessions to see your growth"
```

---

## 9. Settings Flow

```
[Tab bar] ──→ Profile
  ──→ [Settings Screen]
        ├─→ tap "Profile" ──→ [Profile Edit] ──→ Save ──→ back to [Settings]
        ├─→ tap "Notifications" ──→ [Notification Preferences] ──→ toggle (auto-saves) ──→ back
        ├─→ tap "Subscription" ──→ [Paywall Screen]
        │     ├─→ tap "Upgrade to Pro" ──→ native payment sheet (outside the app)
        │     │     ├─→ payment succeeds ──→ plan updated ──→ back to origin screen
        │     │     └─→ payment fails ──→ Payment Error state ──→ Retry or Cancel
        │     └─→ tap "Not now"/back ──→ return to origin screen
        ├─→ tap "Privacy" ──→ [Privacy Screen]
        │     └─→ tap "Delete my data" ──→ Confirm dialog
        │           ├─→ Confirm ──→ data deleted ──→ logged out ──→ [Login Screen]
        │           └─→ Cancel ──→ back to [Privacy Screen]
        └─→ tap "Log out" ──→ Confirm dialog
              ├─→ Confirm ──→ [Login Screen]
              └─→ Cancel ──→ stay on [Settings Screen]
```

The Paywall Screen has two entry points — Settings, and the session-limit guardrail in Section 5 — and always returns to whichever screen launched it, not to a fixed destination.

---

## 10. Alternative Flows

**10.1 — First-time onboarding**
```
[Splash] ──→ [Sign up] ──→ [Goal Picker] ("what do you want to improve?")
  ──→ [Home] (empty state: zero sessions, primary CTA is "Record your first session")
```

**10.2 — Free-tier limit reached mid-flow**
Covered in Section 5; the guardrail fires at the "Analyze" tap, before Processing begins, so no partial session is ever created for a user who can't complete it.

**10.3 — Practice Arena (V2 — not in MVP scope per Build Map)**
```
[Tab bar] ──→ Practice
  ──→ [Practice Mode Picker] (Interview / Pitch / Debate / Teaching)
  ──→ [Live Simulator Screen] ──→ session ends ──→ [Report Screen] (reuses Section 6)
```

**10.4 — AI Coach (V2 — not in MVP scope per Build Map)**
```
[Tab bar] ──→ Insights/Coach
  ──→ [AI Coach Chat] (references session history)
```
The Build Map doesn't define AI Coach's internal navigation beyond the chat entry point — flagged here as open scope for a later design pass, not fabricated.

---

## 11. Error Flows

Every error in this table follows the same pattern from the Build Map's state guidance: plain-language message, one retry action, never a raw error code. Error surfaces use the design system's `danger` color — consistent with that color's existing rule (status-only, never decorative), since an error *is* a status.

| # | Error | Trigger | Session status | Recovery |
|---|---|---|---|---|
| 1 | Permission denied | User denies mic/camera access | n/a (pre-session) | Inline message + "Open Settings" → device settings (external) → back to Record Screen |
| 2 | Upload network failure | Connection drops mid-upload | never reaches `uploaded` | "Retry upload" — file stays queued locally until success or user cancels |
| 3 | Invalid file | Wrong format, or exceeds duration/size limit | rejected before upload | Inline validation on Upload Screen, "Choose another file" |
| 4 | Transcription failure | Speech-to-text call errors out | `processing` → `failed` | Processing Error state: "Something went wrong analyzing this session" + Retry (re-runs from transcription) or Discard |
| 5 | Persona call failure (partial) | One or more persona feedback calls fail; others succeed | `processing` → `done` (partial) | Report renders the personas that succeeded normally; failed ones show a "Retry this perspective" chip instead of blocking the whole report |
| 6 | Processing timeout | No response past the defined threshold | `processing` → `failed` | Same recovery as row 4 |
| 7 | Payment failure | Payment sheet declines | plan unchanged | Payment Error state, Retry or Cancel, returns to Paywall |
| 8 | Free-tier limit reached | Session count exceeds free quota | n/a | Redirected to Paywall before Processing ever starts (Section 5) |
| 9 | No network at launch | App opened offline | n/a | Home shows last cached state + a persistent "You're offline" banner |

> **Architecture decision (not specified in source docs):** row 5 (partial persona failure) isn't addressed in the Build Map. Failing the entire report because one of four persona calls errored would waste a successful transcription and three successful analyses — the partial-render approach preserves what worked and gives the user a cheap, targeted retry.

---

## 12. Session Status State Machine

Directly reflects the `sessions.status` field from the Build Map's data model:

```
uploaded ──→ processing ──→ done
                  └───────→ failed ──(user retries)──→ processing
```

A session never skips `processing` — even a fast analysis still passes through it, since the Processing Screen's staged loading text is itself part of the product's UX (Build Map, Section 15).

---

## 13. Screen → Flow Cross-Reference

Every screen in the Build Map's inventory, and which flow(s) reference it — a check against orphaned screens.

| Screen | Referenced in |
|---|---|
| Splash | Primary Flow |
| Sign up / Login | Primary Flow, Settings Flow (logout/delete destination) |
| Goal Picker | Primary Flow, Alt Flow 10.1 |
| Home | Primary Flow — hub for every other flow |
| Record Screen | Recording Flow, Report Flow ("Record again") |
| Upload Screen | Upload Flow |
| Context + Persona Picker | Persona Selection Flow |
| Processing Screen | Report Flow |
| Report Screen | Report Flow, History Flow (reopened) |
| History Screen | History Flow |
| Progress Screen | Progress Flow |
| Practice Mode Picker (V2) | Alt Flow 10.3 |
| Live Simulator (V2) | Alt Flow 10.3 |
| AI Coach Chat (V2) | Alt Flow 10.4 |
| Settings Screen | Settings Flow |
| Profile Edit | Settings Flow |
| Notification Preferences | Settings Flow |
| Privacy Screen | Settings Flow |
| Paywall Screen | Settings Flow, Persona Selection Flow (guardrail) |

No screen from the Build Map is unreferenced; nothing in this document exists outside that inventory except the explicitly flagged architecture decisions above.
