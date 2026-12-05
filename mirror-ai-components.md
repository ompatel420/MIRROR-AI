# Mirror AI — Component Library

A Figma-style component specification, built strictly on the tokens and component rules already defined in the UI/UX Design System (colors, type scale, spacing, radius, motion, morphism rules) and the component inventory named in the Build Map (§5). Every component below is a **reusable instance**, not a one-off screen element — if it only appears once in the product, it isn't in this library.

No implementation code. This is the layer a Figma component set (and its corresponding dev handoff) would be built *from* — variants, properties, states, and accessibility behavior, in prose and structured tables.

---

## 0. How This Library Is Organized

Following atomic design, since it maps cleanly onto how these components actually compose in Mirror AI's screens:

- **Atoms** — the smallest reusable pieces; can't be broken down further without losing meaning
- **Molecules** — atoms combined into a functional unit with its own purpose
- **Organisms** — larger, often screen-defining components, sometimes composed of several molecules

Every component entry uses the same eight-part structure requested: **Purpose, Properties, Variants, States, Interactions, Accessibility, Usage Guidelines, Examples.**

**Token shorthand used throughout** (full definitions live in the Design System — not redefined here, only referenced):
`bg-app` `bg-surface-1` `bg-surface-2` `bg-surface-hover` · `text-primary` `text-secondary` `text-muted` · `accent` `accent-hover` `accent-muted-bg` `accent-text-on-tint` · `success` `warning` `danger` (+ their bg-tint/text-on-tint pairs) · `border` `border-strong` `border-accent`.

---

# ATOMS

## A1. Button

**Purpose**
The single interactive trigger for every primary and secondary action in the product — "New session," "Analyze," "Save," "Retry," etc. Exists as one component with variants rather than three separate components, so state logic (loading, disabled) is written once.

**Properties** *(Figma property panel)*
| Property | Type | Default | Notes |
|---|---|---|---|
| `variant` | Variant | `primary` | `primary` / `secondary` / `ghost` |
| `label` | Text | "Button" | |
| `icon` | Instance swap | none | Optional leading icon, 20px |
| `size` | Variant | `medium` | `medium` / `small` — small used inline in cards, e.g. "Retry" |
| `disabled` | Boolean | false | |
| `loading` | Boolean | false | Shows spinner in place of label, button stays same width |
| `fullWidth` | Boolean | false | Used in modals/bottom sheets |

**Variants**
- **Primary** — `accent` fill, `#F2F2F4` text. Reserved for the single most important action on a screen (Design System §6: never more than one primary button visible at once).
- **Secondary** — transparent background, `border` outline, `text-primary` text. Used for every other standalone action.
- **Ghost** — no fill, no border, `accent` text only. Used for low-emphasis actions embedded in text-heavy contexts (e.g., "Not now" on the Paywall).

**States**
| State | Visual change |
|---|---|
| Default | As specified per variant |
| Hover | Primary → `accent-hover` fill; Secondary → `border-strong`; Ghost → underline or slight opacity shift |
| Pressed | 150–200ms ease-out scale/opacity dip, per Design System §7 |
| Focus (keyboard) | 2px `accent` outline, offset 2px — never rely on hover-only affordance |
| Disabled | 40% opacity, no hover/press response, `cursor: not-allowed` |
| Loading | Label replaced by an inline spinner; button remains clickable-disabled to prevent double-submit |

**Interactions**
- Single tap/click fires the bound action once; `loading=true` is set synchronously on tap for any action with network latency (e.g., "Analyze," "Save") to prevent double-fires — this is a required interaction, not optional polish.
- Never opens a menu or secondary surface directly — that's a separate pattern (see Chip / Modal trigger).

**Accessibility**
- Minimum tap target 44×44px regardless of visual size (`size=small` still needs invisible padding to hit this).
- `disabled` state is conveyed by both opacity **and** `aria-disabled`/native disabled attribute — never color alone.
- Loading state announces via `aria-live="polite"` (e.g., "Analyzing, please wait") for screen readers, since the visual spinner alone conveys nothing to them.

**Usage Guidelines**
- One primary button per screen, full stop (Design System §6).
- Never use Ghost for anything destructive (delete, log out) — those get Secondary with `danger`-tinted text as a one-off override, not a new variant, since destructive actions are rare enough not to warrant their own permanent variant.

**Examples**
```
[ Analyze ]              ← Primary, enabled
[ Retry ]                ← Secondary, size=small (inline on a failed PersonaCard)
Not now                  ← Ghost (Paywall dismiss)
[ ◌ Analyzing… ]         ← Primary, loading=true
```

---

## A2. Icon Button

**Purpose**
A tap target that is only an icon — back arrows, close (×), overflow menus, share. Separated from Button because it has no label and a different default sizing/hit-area logic.

**Properties**
| Property | Type | Default | Notes |
|---|---|---|---|
| `icon` | Instance swap | required | 20px in nav/buttons, 16px inline per Design System §5 |
| `variant` | Variant | `default` | `default` / `subtle` |
| `disabled` | Boolean | false | |

**Variants**
- **Default** — `text-secondary` icon, `accent` on active/selected (e.g., a filled/active bookmark state)
- **Subtle** — lower-emphasis, e.g., overflow (⋯) menus that shouldn't visually compete with primary content

**States:** Default / Hover (`bg-surface-hover` circular tint behind icon) / Pressed / Focus (accent outline ring) / Disabled (40% opacity)

**Interactions**
- Single tap fires the bound action.
- If it opens a menu (overflow), the icon rotates/reveals a caret only if the design explicitly calls for it — otherwise stays static to avoid unnecessary motion (Design System §7: no decorative motion).

**Accessibility**
- **Always requires an `aria-label`** — this is the one component in the library where skipping an accessible name is a hard failure, since there is no visible text fallback. E.g., "Close," "Go back," "Share analysis."
- 44×44px minimum tap target, icon itself can be smaller (20px) centered within it.

**Usage Guidelines**
- Never pair an Icon Button with a tooltip as its *only* accessible name source — the `aria-label` must exist independent of whether a tooltip renders.

**Examples**
```
(←)  Back — top-left of pushed screens
(×)  Close — top-right of modals
(⋯)  Overflow — SessionCard context menu
```

---

## A3. Input Field

**Purpose**
Text entry for auth (email/password), Profile Edit (name), and any free-text entry point (e.g., Custom context label, if implemented).

**Properties**
| Property | Type | Default | Notes |
|---|---|---|---|
| `label` | Text | — | Always visible above the field, never placeholder-only |
| `placeholder` | Text | — | Supplementary, not a label replacement |
| `type` | Variant | `text` | `text` / `email` / `password` |
| `helperText` | Text | none | Below the field, `text-secondary` |
| `errorText` | Text | none | Replaces helperText when present, `danger` color |
| `disabled` | Boolean | false | |

**Variants**
- **Text** — standard entry
- **Email** — same visual, semantic keyboard/validation hint on mobile
- **Password** — includes a show/hide toggle icon button, masked by default

**States**
| State | Visual |
|---|---|
| Default | `bg-surface-1`, `border` outline, `text-primary` |
| Focus | `border-strong` or `border-accent` outline, per Design System §1.5 |
| Filled | Same as default, just non-empty |
| Error | `danger` border + `errorText` shown below, replacing helper text |
| Disabled | `text-muted` value, `bg-surface-1` at reduced opacity |

**Interactions**
- Validation fires on blur, not on every keystroke (avoids flashing an error while the user is still mid-type) — except password strength, which may update live as a secondary, non-blocking hint.
- Password visibility toggle is a tap-and-hold-free simple toggle (not press-and-hold) for accessibility.

**Accessibility**
- `label` is a real associated `<label>`, not a floating placeholder mistaken for one — placeholders disappear on input and fail low-vision/cognitive accessibility if relied upon alone.
- Error state is announced via `aria-invalid` + `aria-describedby` pointing at the error text, not conveyed by color alone.

**Usage Guidelines**
- Never use placeholder text as the only labeling mechanism (this is the single most common accessibility violation in form design — explicitly guarded against here).
- Error copy is specific ("Enter a valid email address," not "Invalid input").

**Examples**
```
Email
┌─────────────────────────┐
│ you@example.com          │
└─────────────────────────┘

Password                                    👁
┌─────────────────────────┐
│ ••••••••••••              │
└─────────────────────────┘
⚠ Password must be at least 8 characters      ← errorText, danger color
```

---

## A4. Chip (Selectable)

**Purpose**
The single-select and filter interaction pattern — powers Context Selection (Interview/Pitch/Lecture/…), History's filter-by-context, and Progress's metric switcher.

**Properties**
| Property | Type | Default | Notes |
|---|---|---|---|
| `label` | Text | required | |
| `selected` | Boolean | false | |
| `mode` | Variant | `single-select` | `single-select` / `filter` — filter allows deselect-to-clear, single-select in a picker generally requires one active |

**Variants**
- **Single-select** (Context Picker) — exactly one chip active at a time within its group
- **Filter** (History context filter) — toggles a list filter; "All" is itself a chip, not a separate control

**States**
| State | Visual |
|---|---|
| Unselected | Transparent bg, `border` outline, `text-secondary` |
| Selected | `accent-muted-bg` fill, `accent-text-on-tint` text, no border needed |
| Hover (unselected) | `border-strong` |
| Focus | `accent` outline ring |
| Disabled | Rare — used only if a context becomes unavailable mid-session |

**Interactions**
- Tap toggles selection. In `single-select` mode, selecting one chip deselects all siblings in the same group — the group manages this, not the individual chip.
- No long-press or secondary action.

**Accessibility**
- Rendered as a radio-group (`single-select`) or a set of toggle buttons (`filter`) semantically — not a set of unlabeled `<div>`s, so screen readers announce "Pitch, selected, 2 of 6" correctly.

**Usage Guidelines**
- Radius: fully rounded (999px), per Design System §4.
- Never mix chip selection with a checkbox visual in the same group — pick one interaction metaphor per screen (chips for Context, a distinct tile pattern for Persona — see A5/M1).

**Examples**
```
( Interview )  ( Pitch ✓ )  ( Lecture )  ( Meeting )  ( Podcast )  ( Custom )
                    ↑ selected (accent-muted-bg + accent-text-on-tint)
```

---

## A5. Toggle Switch

**Purpose**
Binary on/off control — Notification Preferences, master notification opt-in.

**Properties**
| Property | Type | Default | Notes |
|---|---|---|---|
| `checked` | Boolean | false | |
| `disabled` | Boolean | false | |
| `label` | Text | — | Always paired with visible label text to the left |

**Variants:** none — this is intentionally a single-variant atom; don't fork it for different colors per category (violates Design System §1.4's "semantic colors mean status only" rule — a notification toggle being "on" is not a status, so it uses `accent`, not `success`).

**States**
| State | Visual |
|---|---|
| Off | `bg-surface-2` track, `text-muted` thumb offset left |
| On | `accent` track, `#F2F2F4` thumb offset right |
| Disabled (off/on) | 40% opacity, no interaction |
| Focus | `accent` outline ring around the whole control |

**Interactions**
- Tap anywhere on the track (not just the thumb) toggles state.
- Auto-saves immediately on toggle — no separate Save button (matches App Flow's explicit "toggle (auto-saves)" behavior for Notification Preferences).
- 150–200ms ease-out slide animation on state change.

**Accessibility**
- Native `role="switch"` with `aria-checked`, not a repurposed checkbox — screen readers announce "on/off," not "checked/unchecked," which matches user mental model for settings.
- Label is tap-target-linked (tapping the label text also toggles).

**Usage Guidelines**
- Always paired with a visible text label — never an icon-only toggle.

**Examples**
```
Inactivity reminders                    ●━━━  (off)
Milestone alerts                        ━━━●  (on, accent track)
```

---

## A6. Badge / Score Chip

**Purpose**
The core "scanning shortcut" of the whole product (Design System §1.4) — a compact, color-coded score display used everywhere a number needs an at-a-glance quality read: PersonaCards, SessionCards, the Report hero, Metric Cards.

**Properties**
| Property | Type | Default | Notes |
|---|---|---|---|
| `value` | Number | required | One decimal max (`8.7`, never `8.70`) |
| `label` | Text | optional | One-word status, e.g. "Excellent" — required when used standalone (Design System §8: never color alone) |
| `size` | Variant | `medium` | `medium` (cards) / `large` (Report hero) |

**Variants — driven entirely by `value`, not manually set** (Design System §1.4):
- **Success** — score ≥ 8 → `success` bg-tint + text-on-tint
- **Warning** — score 6–7.9 → `warning` bg-tint + text-on-tint
- **Danger** — score < 6 → `danger` bg-tint + text-on-tint

**States:** Static display component — no interactive states. If it ever becomes tappable (e.g., tap score to see scoring breakdown), that's a distinct future component, not a state of this one.

**Interactions:** None by default — purely informational. Any tap behavior belongs to its parent container (e.g., tapping the whole PersonaCard, not the badge specifically).

**Accessibility**
- Screen reader text always includes both the number **and** the word label: "8.7, Excellent" — never announces color, and never relies on the visual color-coding alone to convey meaning (Design System §8 accessibility note, made concrete here).

**Usage Guidelines**
- This is the **only** place `success`/`warning`/`danger` colors are allowed to appear (Design System §1.4's central rule) — if a designer reaches for these colors anywhere else (a nav icon, a decorative highlight), that's a design-system violation, not a valid new use case.
- Fully rounded pill shape, per Design System §4.

**Examples**
```
( 8.7 · Excellent )   ← success tint
( 6.4 · Needs attention ) ← warning tint
( 4.9 · Weak )         ← danger tint
```

---

## A7. Persona Avatar

**Purpose**
Consistent visual identity for personas without needing custom artwork per persona — scales to any number (including future custom personas) with zero new design work.

**Properties**
| Property | Type | Default | Notes |
|---|---|---|---|
| `initials` | Text | required | Derived from persona display name (e.g., "Investor" → "IN") |
| `size` | Variant | `medium` | `small` (32px, SessionCard/list contexts) / `medium` (40px, PersonaCard) / `large` (64px, expanded card state) |

**Variants:** Size only — color treatment never varies per persona (Design System §9: "Initials-based avatars," not per-persona custom colors, to keep the system scalable).

**States:** Static — no interactive states of its own.

**Interactions:** None directly; sits inside interactive parents (PersonaCard, Persona Selection Tile).

**Accessibility**
- Decorative when paired with adjacent visible persona name text (`aria-hidden`); if it ever appears alone (e.g., a compact avatar-only list), it needs its own `aria-label` with the full persona name, not just initials.

**Usage Guidelines**
- Always `accent-muted-bg` circle + `accent-text-on-tint` letters — never a photo, never per-persona custom colors (Design System §9 Do/Don't table, "Initials-based avatars" vs. "Stock/AI face photos").
- Fully rounded, per Design System §4.

**Examples**
```
 (TE)   Teacher
 (IN)   Investor
 (HR)   HR
```

---

## A8. Context Tag

**Purpose**
A small, non-interactive label identifying which context a session belongs to — appears on every SessionCard and in History filtering context.

**Properties**
| Property | Type | Default | Notes |
|---|---|---|---|
| `label` | Text | required | e.g. "Pitch," "Interview" |

**Variants:** none — deliberately a single flat style; this is metadata, not a status, so it must **not** borrow success/warning/danger coloring (a common mistake to guard against explicitly, since it visually resembles Badge/Score Chip at a glance).

**States:** Static.

**Interactions:** None — tapping a Context Tag on a SessionCard does nothing on its own; the whole card is the tap target (see M4).

**Accessibility:** Plain text, read as part of the SessionCard's accessible label, not a separately focusable element.

**Usage Guidelines**
- Uses `text-secondary` on `bg-surface-1` or a subtle neutral chip — never accent or semantic colors, to visually stay distinct from Badge/Score Chip and Chip (selectable).

**Examples**
```
[ Pitch ]   [ Interview ]   [ Lecture ]
```

---

# MOLECULES

## M1. Persona Selection Tile

**Purpose**
The picker-context representation of a persona — distinct from PersonaCard (M2), which shows *results*, not a *choice*. Used only in the Context + Persona Picker.

**Properties**
| Property | Type | Default | Notes |
|---|---|---|---|
| `avatar` | Instance (A7) | required | |
| `name` | Text | required | |
| `description` | Text | required | One-line description under the name (Build Map §14) |
| `selected` | Boolean | false | |
| `disabled` | Boolean | false | Used when selection cap (4) is reached and this tile isn't already selected |

**Variants:** Selected / Unselected — visually distinguished by border and background, not by hiding/showing a checkbox (keeps the whole tile tappable and visually calm).

**States**
| State | Visual |
|---|---|
| Unselected | `bg-surface-1`, `border` outline |
| Selected | `border-accent` (2px), subtle `accent-muted-bg` wash |
| Hover | `bg-surface-hover` |
| Disabled | 40% opacity, non-interactive (selection cap reached) |
| Focus | `accent` outline ring |

**Interactions**
- Tap toggles selection, respecting the 2–4 selection bound owned by the parent picker (Feature Logic §2.4) — the tile itself doesn't know the count, only whether it's individually enabled.
- No swipe or long-press behavior.

**Accessibility**
- Rendered as a toggle button with `aria-pressed`, in a group announced as "2 of 4 selected" via a live region tied to the parent picker, not each individual tile.

**Usage Guidelines**
- Never reuse PersonaCard (M2) for this — a selection tile and a results card have different states (selectable vs. expandable) and conflating them creates ambiguous interaction expectations.

**Examples**
```
┌───────────────────────────┐   ┌───────────────────────────┐
│ (TE) Teacher            │   │ (IN) Investor          ✓ │  ← selected
│ Supportive, clarity-focused│   │ Skeptical, numbers-focused │
└───────────────────────────┘   └───────────────────────────┘
```

---

## M2. PersonaCard

**Purpose**
The signature results component — one per persona, displaying that persona's simulated reaction after analysis. The Build Map names this as a component to "build once, reuse everywhere" (§5), and it's the primary content of the Report Screen.

**Properties**
| Property | Type | Default | Notes |
|---|---|---|---|
| `avatar` | Instance (A7) | required | |
| `personaName` | Text | required | |
| `feedbackText` | Text | required (unless `callStatus=failed`) | 2–3 sentences |
| `score` | Instance (A6, Badge) | required (unless failed) | |
| `focusArea` | Text | optional | Short phrase |
| `callStatus` | Variant | `success` | `success` / `failed` — drives the partial-failure UI (Feature Logic §3.5) |
| `expanded` | Boolean | false | |

**Variants**
- **Collapsed (default)** — avatar, name, 2–3 line feedback truncated, score badge
- **Expanded** — full feedback text, inline within the card (not a modal push — Design System's max-two-elevation rule, App Flow §6 architecture decision)
- **Failed** — replaces feedback/score with a "Retry this perspective" affordance instead of blocking the whole card

**States**
| State | Visual |
|---|---|
| Default | `bg-surface-1`, 12px radius, hairline border |
| Hover | `bg-surface-hover` |
| Expanded | Card grows in place; no shadow added (flat rule holds even mid-interaction) |
| Failed | Muted feedback area, `danger`-tinted "Retry" affordance in place of the score badge |
| Loading (retry in flight) | Inline spinner replaces the Retry button momentarily |

**Interactions**
- Tap the card body → toggles expanded/collapsed in place.
- Tap "Retry this perspective" (failed state only) → re-fires just that persona's call, doesn't affect sibling cards.
- Swipeable as a horizontal set (multiple PersonaCards swipe together on the Report Screen) — the swipe gesture belongs to the parent carousel, not the individual card.

**Accessibility**
- Expand/collapse is a real disclosure widget (`aria-expanded`), not a div with a click handler — screen reader users get "Teacher feedback, collapsed, double-tap to expand."
- Failed state announces plainly: "Teacher's feedback failed to generate. Retry available."

**Usage Guidelines**
- Never remove a failed card from the layout — showing "3 of 4 personas" silently would look like a bug rather than a known, recoverable state (Feature Logic §3.5's explicit design intent).
- Animate entrance with fade + 8px upward translate, staggered ~40ms per card (Design System §7).

**Examples**
```
┌─────────────────────────────────────────┐
│ (IN) Investor                (6.4·Attn) │
│ There's a real opportunity here and     │
│ you framed the problem well, but I…     │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ (CE) CEO                                 │
│ Feedback unavailable.        [ Retry ]   │  ← failed variant
└─────────────────────────────────────────┘
```

---

## M3. MetricRing / MetricBar

**Purpose**
Visualizes the four core metrics (WPM, filler count, clarity, confidence) as something more legible than a bare number — per Build Map §3's explicit note that these should be "bars/rings, not just numbers."

**Properties**
| Property | Type | Default | Notes |
|---|---|---|---|
| `metricLabel` | Text | required | e.g. "Clarity" |
| `value` | Number | required | |
| `maxValue` | Number | 10 | 10 for clarity/confidence; WPM/filler use a context-appropriate scale, not 0–10 |
| `displayType` | Variant | `ring` | `ring` / `bar` |
| `statusLabel` | Text | optional | 12px micro-copy, e.g. "Needs work" (Design System §3 type scale) |

**Variants**
- **Ring** — circular progress indicator, used for the two headline judgment metrics (clarity, confidence)
- **Bar** — horizontal, used for WPM and filler count where "fullness" is less meaningful than a comparative scale

**States**
| State | Visual |
|---|---|
| Default | `accent` stroke/fill at rest |
| Loading | Empty ring/bar with a subtle pulse, before the count-up animation runs |
| Filled (on load) | Count-up animation 0 → value, per Design System §7 |

**Interactions:** Static display, no tap behavior in MVP. (Future: tap to see historical trend for this specific metric — see Future Improvements in the Feature Logic doc, §5.2.)

**Accessibility**
- The numeric value and label are always in the accessible text, not conveyed by ring fill percentage alone.

**Usage Guidelines**
- Card container: `bg-surface-1`, 12px radius (Design System §6, Metric card rules) — label (13px/500/secondary) → number (24–32px/600/primary) → optional status line (12px, semantic color if truly a status, otherwise `text-secondary`).

**Examples**
```
   ╭───╮
  │ 8.6 │   Clarity
   ╰───╯   "Strong structure"

WPM  ▓▓▓▓▓▓▓▓░░  142
```

---

## M4. SessionCard

**Purpose**
The compact, scannable representation of a past session — used on Home's "Recent sessions" row and throughout History.

**Properties**
| Property | Type | Default | Notes |
|---|---|---|---|
| `thumbnail` | Image/Instance | optional | Waveform snapshot or generic icon if unavailable |
| `contextTag` | Instance (A8) | required | |
| `date` | Text | required | |
| `score` | Instance (A6, Badge) | required (omitted if `status=failed`) | |
| `status` | Variant | `done` | `done` / `failed` — per the session state machine |

**Variants**
- **Standard (done)** — full card with score badge
- **Failed** — muted styling, "Retry" affordance instead of a score (mirrors PersonaCard's failed pattern for consistency across the system)

**States:** Default / Hover (`bg-surface-hover`) / Pressed / Focus (accent outline)

**Interactions**
- Tap anywhere on the card → reopens the Report Screen for that session (History Flow §7), or, for a failed session, resumes/retries processing.
- No swipe-to-delete in MVP — deletion happens via Settings' account-level "Delete my data," not per-session (consistent with the data model not defining per-session delete).

**Accessibility**
- Entire card is one focusable, labeled element: "Pitch session, July 28, score 8.7, Excellent" — not a collection of separately-focusable sub-elements a screen reader user has to piece together.

**Usage Guidelines**
- 12px radius, `bg-surface-1`, hairline border consistent with every other card in the system — no special-casing.

**Examples**
```
┌───────────────────────────┐
│ [waveform]  [ Pitch ]      │
│ Jul 28              8.7·Ex │
└───────────────────────────┘
```

---

## M5. Empty State

**Purpose**
Fills the "nothing here yet" moment on Home, History, and Progress with a clear next action rather than a blank screen — explicitly called out in the Build Map (§15) as worth real design effort.

**Properties**
| Property | Type | Default | Notes |
|---|---|---|---|
| `illustration` | Instance swap | required | Simple, on-brand line illustration — no stock imagery |
| `message` | Text | required | e.g. "Record your first session" |
| `ctaLabel` | Text | optional | |
| `ctaAction` | Instance (A1, Button) | optional | Omitted for states with no actionable next step (e.g., Progress's "complete two sessions") |

**Variants**
- **Actionable** — includes a CTA button (Home/History's "no sessions yet")
- **Informational only** — message with no button (Progress's "complete two sessions to see your growth" — there's no single action that satisfies this, so no CTA is forced)

**States:** Static — no interactive states beyond its optional embedded Button.

**Interactions:** The CTA button (if present) follows Button (A1)'s interaction spec exactly; the Empty State itself has no independent behavior.

**Accessibility**
- Illustration is `aria-hidden` (decorative); the message text is the real accessible content.

**Usage Guidelines**
- Never pair with a spinner or loading treatment — Empty State means "confirmed zero," not "still loading" (that's ProcessingState's job, M6).

**Examples**
```
        [ illustration ]
    Record your first session
        [  Get started  ]
```

---

## M6. Processing State

**Purpose**
The staged, rotating-status loading experience that makes AI processing feel intelligent rather than opaque — the Build Map (§15) explicitly notes that even fake sequential timing reads as more considered than a bare spinner.

**Properties**
| Property | Type | Default | Notes |
|---|---|---|---|
| `statusText` | Text | required | Cycles through: "Transcribing…" → "Analyzing tone…" → "Getting {persona}'s take…" per persona |
| `progress` | Number | optional | 0–100 if a real progress signal exists; otherwise indeterminate |

**Variants:** Determinate (real progress %) / Indeterminate (looping animation, no known duration) — most of Mirror AI's pipeline is indeterminate, since LLM call duration isn't predictable.

**States:** Active (looping/updating) → Complete (auto-transitions to the Report Screen, this component simply unmounts) → Failed (this component is replaced by the Processing Error state, a distinct component — see M9).

**Interactions:** No user interaction available during processing by design — there's no cancel button, since a partial/interrupted analysis has no clean recovery state defined in the current spec (flagged: cancel-mid-processing is not addressed in the source docs and is not assumed here).

**Accessibility**
- Status text changes are announced via `aria-live="polite"` so screen reader users hear each stage update, not just the first one.
- The animation itself carries no meaning beyond "still working" — never the sole indicator that something is happening (the text label always accompanies it).

**Usage Guidelines**
- Glassmorphism is permitted here if this state overlays content (Design System §2: modal backdrops and the recording overlay are the two allowed glass contexts) — otherwise stays flat like everything else.

**Examples**
```
         ◌
   Getting Investor's take…
```

---

## M7. Toast

**Purpose**
Lightweight, transient confirmation or error messaging — save confirmations, non-blocking errors (Build Map §5).

**Properties**
| Property | Type | Default | Notes |
|---|---|---|---|
| `message` | Text | required | |
| `variant` | Variant | `neutral` | `neutral` / `success` / `danger` |
| `duration` | Number | 3000ms | Auto-dismiss timing |

**Variants**
- **Neutral** — `bg-surface-2`, `text-primary` (general confirmations, e.g. "Preferences saved")
- **Success** — `success` accent stripe/icon (rare — most confirmations are neutral to avoid overusing semantic color outside scoring contexts)
- **Danger** — `danger` accent stripe/icon (e.g., "Upload failed")

**States:** Entering (slide/fade in) → Visible → Exiting (fade out) → Dismissed

**Interactions**
- Auto-dismisses after `duration`; optionally swipe-to-dismiss early.
- Never blocks underlying content or requires an explicit "OK" tap — that's a Modal/Confirmation Dialog's job, not a Toast's.

**Accessibility**
- Announced via `aria-live="polite"` (or `"assertive"` for `danger` variant) so it's heard even though it's not focus-stealing.
- Must remain on screen long enough to be read by assistive tech, not tuned purely for sighted-user speed — 3000ms minimum, longer for longer messages.

**Usage Guidelines**
- One toast at a time; queue, don't stack, if multiple fire in quick succession.

**Examples**
```
┌─────────────────────────────┐
│ ✓ Preferences saved            │
└─────────────────────────────┘
```

---

## M8. Transcript Accordion

**Purpose**
In-place expandable transcript view with inline filler-word highlighting — part of the Report Screen (Feature Logic §4.2), never a separate navigation.

**Properties**
| Property | Type | Default | Notes |
|---|---|---|---|
| `transcriptText` | Text | required | |
| `highlightedRanges` | List | optional | Filler-word match positions from Metrics (M3's underlying data) |
| `expanded` | Boolean | false | |

**Variants:** none beyond expanded/collapsed — this is a single-purpose disclosure component, not a family.

**States:** Collapsed (header row only: "View transcript" + chevron) / Expanded (full text, highlights visible) / Loading (rare — only if transcript is fetched lazily on first expand)

**Interactions**
- Tap header row toggles expand/collapse in place, consistent with the design system's flat, no-new-screen philosophy.
- Highlighted words are visually marked but not independently interactive in MVP (future: tap to jump to that audio moment, per Feature Logic §4.2's flagged future improvement).

**Accessibility**
- Standard disclosure pattern (`aria-expanded`, `aria-controls`), chevron rotates 180° on expand as the only state-change animation.
- Highlighted filler words are marked with `<mark>`-equivalent semantics, not color alone (a background tint plus a subtle underline, so the distinction survives grayscale/colorblind rendering).

**Usage Guidelines**
- Never truncate the transcript once expanded — full text always, scrollable within the card if long, per the Report Screen's design intent of full transparency into the source material.

**Examples**
```
▸ View transcript
──────────────────────────
▾ View transcript
"So, um, the main idea here is that our approach, like,
 really focuses on..."
        ↑ highlighted filler words (bg tint + underline)
```

---

## M9. Comparison Delta Indicator

**Purpose**
Shows the "+0.6 vs. last time" style change indicator that powers Compare to Last Session and Progress milestones — a small but load-bearing component for the entire growth narrative.

**Properties**
| Property | Type | Default | Notes |
|---|---|---|---|
| `deltaValue` | Number | required | Can be negative |
| `unit` | Variant | `points` | `points` / `percent` |
| `direction` | Variant (derived) | — | `up` / `down` / `flat`, computed from sign of `deltaValue`, not manually set |

**Variants**
- **Positive** — small up-arrow glyph + `success` text color
- **Negative** — down-arrow glyph + `danger` text color
- **Flat** (delta = 0) — neutral dash glyph, `text-secondary` — deliberately not colored at all, since "no change" isn't a status worth flagging in either direction

**States:** Static display only.

**Interactions:** None — purely informational, sits inline next to a MetricRing/Badge.

**Accessibility**
- Announces as "up 0.6 points" / "down 0.3 points" / "unchanged" — arrow glyph alone is never the only signal (mirrors the Badge's color-plus-text rule).

**Usage Guidelines**
- This is the **second** (and last) place in the system where `success`/`danger` are allowed outside the strict Badge rule — justified because a delta genuinely is a status (improved/declined), not decoration. Never extend this allowance further without updating the Design System's core color rule.

**Examples**
```
Clarity  8.6  ▲ +0.6        ← success-colored delta
WPM      142  ▼ -8          ← danger-colored delta (slower can be good or bad — copy nuance is a content concern, not this component's)
```

---

# ORGANISMS

## O1. Modal / Bottom Sheet

**Purpose**
The one place in the entire product allowed to use elevation (shadow) and, on mobile, glassmorphic backdrop blur — reserved for genuinely blocking interactions: Persona/Context pickers on small screens (if inline doesn't fit), Confirmation Dialogs, Paywall.

**Properties**
| Property | Type | Default | Notes |
|---|---|---|---|
| `title` | Text | optional | |
| `content` | Slot | required | Arbitrary child content |
| `dismissible` | Boolean | true | False for flows that must resolve (e.g., mid-purchase) |
| `presentation` | Variant | `modal` | `modal` (centered, desktop/tablet) / `bottomSheet` (mobile-native pattern) |

**Variants**
- **Modal** — centered card, `box-shadow: 0 12px 32px rgba(0,0,0,0.4)` (the one shadow allowance in the whole system, Design System §2)
- **Bottom Sheet** — slides up from the bottom edge, rounded top corners only
- **Confirmation** — a constrained modal variant: title + short body + two actions (Confirm/Cancel), used for every destructive or irreversible action (delete data, log out, discard recording)

**States:** Entering (fade + slide, backdrop blur ramps in) / Open / Exiting

**Interactions**
- Backdrop tap dismisses (if `dismissible=true`); Confirmation variant should generally set `dismissible=false` on the destructive path specifically (require an explicit choice, not an accidental backdrop tap) while still allowing Cancel.
- Focus is trapped within the modal while open; returns to the triggering element on close.

**Accessibility**
- `role="dialog"`, `aria-modal="true"`, labeled by `title`.
- Focus moves to the modal on open (typically the first interactive element or the Cancel button for destructive confirmations, to avoid an accidental default-confirm on Enter).
- Escape key closes if `dismissible=true`.

**Usage Guidelines**
- Backdrop recipe exactly as specified in Design System §2: `rgba(21,21,27,0.72)` + `blur(20px)` + hairline border — never stack an additional shadow on top of the blur.
- This is the only component permitted to exceed the two-elevation-level rule (app → card → **modal**) — nothing should ever open a modal from within a modal.

**Examples**
```
░░░░░░░░░░░░░░░░░░░░░░░░░  ← blurred backdrop
   ┌───────────────────┐
   │ Discard recording?   │
   │ This can't be undone.│
   │ [Cancel]  [Discard]  │
   └───────────────────┘
```

---

## O2. Tab Bar

**Purpose**
Primary navigation scaffold — Home / Record / Progress / Practice / Profile, present on nearly every top-level screen.

**Properties**
| Property | Type | Default | Notes |
|---|---|---|---|
| `items` | List | 5 fixed items | Home, Record (center), Progress, Practice, Profile |
| `activeItem` | Variant | `home` | |

**Variants**
- **Standard** — five equal-weight items
- **Center-emphasized** — the Record item is visually larger/elevated relative to its siblings, per Build Map §4's "Record (center, prominent)"

**States**
| Item state | Visual |
|---|---|
| Inactive | `text-secondary` icon + label |
| Active | `accent` icon + label, `accent-muted-bg` background + 3px solid left-edge bar **only if rendered as a sidebar** (Design System §6's Nav rules describe the sidebar treatment; the bottom tab bar equivalent is an accent icon/label + a small active dot or top-edge accent line, not a left bar, since bottom bars have no "left edge" concept — noted here as an adaptation, not a contradiction) |
| Pressed | Brief opacity dip, 150ms |

**Interactions**
- Tap navigates to that top-level screen; tapping the already-active item is a no-op (or scrolls-to-top on list screens, a common but optional convention).
- The center Record item's tap behavior is a shortcut into the Recording Flow, not a "screen" in the same sense as the other four.

**Accessibility**
- Rendered as a `role="tablist"`/`tab` set (or platform-native tab bar semantics), with the active tab announced.
- Center Record button gets its own clear `aria-label` ("Start new recording") since its icon-forward treatment might otherwise read ambiguously next to labeled siblings.

**Usage Guidelines**
- Background: `bg-app` or one shade darker — never `bg-surface-1` (Design System §6: nav should recede, not compete with content).
- Exactly five items, no more — Build Map §4 sets this as a hard ceiling, not a current-count coincidence.

**Examples**
```
 Home    ⬤ Record    Progress    Practice    Profile
  ↑ inactive  ↑ prominent, center     ↑ inactive
```

---

## O3. Growth Chart

**Purpose**
The Progress screen's core visualization — one metric at a time, over time, delivering the "long-term memory" promise (Build Map §2).

**Properties**
| Property | Type | Default | Notes |
|---|---|---|---|
| `metric` | Variant | `overall_score` | `overall_score` / `clarity` / `confidence` / `wpm` / `filler_word_count` |
| `dataPoints` | List | required | `{date, value}` pairs, one per completed session |
| `milestones` | List | optional | Callout markers (M9-style deltas) plotted at specific points |

**Variants:** Single metric, switchable — not a multi-line comparison chart in MVP (that's a named future improvement in the Feature Logic doc, §5.2, not built now).

**States:** Loading (skeleton line, no data yet) / Populated / Empty (handled upstream by Empty State, M5 — the chart itself never renders with zero points)

**Interactions**
- Metric switcher (a Chip group, A4) redraws the line — the chart component itself just receives a new `metric` prop, it doesn't own the switching UI.
- Points are plotted on actual session dates, never interpolated between sparse sessions (Feature Logic §5.2's explicit rule against implying data that doesn't exist).

**Accessibility**
- Provide a text-table equivalent of the chart data behind a "View as table" affordance or in the accessible DOM — a line chart's trend is not reliably perceivable via screen reader from the SVG alone.

**Usage Guidelines**
- Line stroke: `accent`, per the one signature-visual-moment principle extending consistently from the Radar Chart (O4) to this component — both are the product's two chart moments, and both use the identical accent stroke language so they read as part of one system.

**Examples**
```
Clarity
10 ┤                              ●
 8 ┤                    ●
 6 ┤          ●
 4 ┤●
   └──────────────────────────────
   Jun 1        Jun 20       Jul 15
```

---

## O4. Radar / "Communication DNA" Chart

**Purpose**
The single signature visual moment of the product (Design System §6) — a multi-axis snapshot of a session's or a user's overall communication profile. Given deliberate extra room and a load-in animation, unlike every other restrained component in the system.

**Properties**
| Property | Type | Default | Notes |
|---|---|---|---|
| `axes` | List | required | e.g. Clarity, Confidence, Pacing, Engagement, Persona-average — exact axis set is a content decision outside this spec |
| `values` | List | required | One value per axis, 0–10 scale |

**Variants:** none — this is intentionally a single, consistent treatment everywhere it appears (Report Screen, possibly a Progress aggregate view).

**States:** Loading (axes drawn, no fill) → Animating in (shape draws on load, per Design System §6 — "the one indulgence worth keeping") → Static (settled)

**Interactions:** Static once loaded in MVP — no per-axis drill-down (a plausible future enhancement, not specified in source docs, so not assumed here).

**Accessibility**
- Same text-table equivalent requirement as the Growth Chart (O3) — a radar shape is even less accessible via screen reader than a line chart and needs an explicit tabular fallback.

**Usage Guidelines**
- Stroke: `accent`, 2px. Fill: `accent` at 15% opacity — the **one** place a translucent fill is allowed to substitute for what would otherwise be a gradient (Design System §2 explicitly calls this out as a fill, not a gradient, and therefore compliant with the no-gradients rule).
- Give it real screen space — this is the one component the system explicitly says not to shrink into a corner.

**Examples**
```
          Clarity
            ╱╲
  Engage ‾‾╱  ╲‾‾ Confidence
          ╲    ╱
          ‾╲  ╱‾
         Pacing
   (accent stroke, 15%-opacity accent fill)
```

---

## O5. Waveform Recorder

**Purpose**
The live capture interface — waveform visualization + running timer during Record Screen use, the very first interactive surface in the core product loop.

**Properties**
| Property | Type | Default | Notes |
|---|---|---|---|
| `isRecording` | Boolean | false | |
| `elapsedSeconds` | Number | 0 | |
| `maxSeconds` | Number | 180 | 3-minute cap, per Build Map §14 |
| `amplitudeData` | Stream | — | Live audio input driving the waveform shape |

**Variants**
- **Idle** — static placeholder waveform, Record button prominent
- **Recording** — live waveform animates with input, timer counts up, Stop button replaces Record
- **Approaching limit** — a subtle warning treatment (e.g., timer color shift, not a jarring alert) as `elapsedSeconds` nears `maxSeconds`, per Build Map §14's "duration limit warning (keep it short)"

**States:** Idle → Recording → Approaching limit → Auto-stopped (at cap) or Manually stopped

**Interactions**
- Tap Record → begins capture (gated on permission, handled upstream by the Record Screen, not this component).
- Tap Stop → ends capture, hands off to Preview.
- No pause/resume in MVP (not specified in source docs — recording is continuous start-to-stop only).

**Accessibility**
- Timer value is exposed as accessible text, updating via `aria-live="polite"` at a throttled interval (not every second, to avoid overwhelming screen reader output) — e.g., announced at 30-second intervals or on approaching-limit transition.
- The waveform visualization itself is purely decorative (`aria-hidden`) — it conveys no information not already available via the timer and recording-state announcement.

**Usage Guidelines**
- This is one of the two permitted glassmorphism contexts if it renders as an overlay (Design System §2: "the recording overlay") — otherwise flat like the rest of the system.
- Warning treatment approaching the cap must not rely on color shift alone (pair with a text countdown, e.g., "0:15 left").

**Examples**
```
        ▁▂▄▇▅▃▂▁▃▅▇▄▂▁
              0:47 / 3:00
           [ ● Stop ]
```

---

# Appendix — Component-to-Screen Cross-Reference

Traceability check: every component above maps to at least one screen in the Build Map's inventory; nothing here was invented without a corresponding UI need.

| Component | Used in |
|---|---|
| Button | Every screen with an action |
| Icon Button | Nav headers, modals, SessionCard overflow |
| Input Field | Sign Up/Login, Profile Edit |
| Chip (Selectable) | Context Picker, History filter, Progress metric switch |
| Toggle Switch | Notification Preferences |
| Badge / Score Chip | PersonaCard, SessionCard, Report hero, MetricRing status line |
| Persona Avatar | Persona Selection Tile, PersonaCard |
| Context Tag | SessionCard |
| Persona Selection Tile | Context + Persona Picker |
| PersonaCard | Report Screen |
| MetricRing / MetricBar | Report Screen metrics row |
| SessionCard | Home (recent sessions), History |
| Empty State | Home, History, Progress (zero/low-data states) |
| Processing State | Processing Screen |
| Toast | Settings saves, non-blocking errors app-wide |
| Transcript Accordion | Report Screen |
| Comparison Delta Indicator | Report (Compare to last session), Progress (milestones) |
| Modal / Bottom Sheet | Discard-recording confirm, log out confirm, delete-data confirm, Paywall |
| Tab Bar | Global navigation |
| Growth Chart | Progress Screen |
| Radar / Communication DNA Chart | Report Screen |
| Waveform Recorder | Record Screen |

---

## Appendix — Consistency Notes with the Design System

- **Semantic color discipline is enforced at the component level, not just documented as a rule.** Badge (A6) and Comparison Delta Indicator (M9) are the *only two* components in this library permitted to use `success`/`warning`/`danger` — every other component's spec explicitly states it must not, closing the gap between the Design System's stated rule (§1.4) and how easy it would otherwise be to violate in practice.
- **The two-elevation-level rule (app → card → modal)** is enforced by Modal/Bottom Sheet (O1) being the only component allowed a shadow, and by PersonaCard's expand behavior deliberately staying inline rather than escalating to a third level.
- **The two permitted glassmorphism contexts** from Design System §2 map to exactly two components here: Modal/Bottom Sheet (O1) and Waveform Recorder (O5, when presented as an overlay) — no other component's spec includes a blur treatment.
