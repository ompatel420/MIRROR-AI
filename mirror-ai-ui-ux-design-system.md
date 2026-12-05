# Mirror AI — UI/UX Design System

Everything needed to build the visual layer with zero guesswork: exact colors, when to use morphism (and when not to), typography, spacing, and component rules.

---

## 0. The one-paragraph version (paste this into any AI coding tool)

> Build Mirror AI as a **dark-first, flat, minimal** interface. Background near-black (`#0B0B0F`), cards slightly lighter (`#15151B`) with a 1px hairline border, no drop shadows anywhere except modals. Text is off-white (`#F2F2F4`) for primary, muted gray (`#9A9AA6`) for secondary. One accent color only — violet (`#7C5CFC`) — used for the logo, primary buttons, active nav state, and chart lines. Score/status colors (green `#34C77B`, amber `#F0A93B`, red `#EF4C4C`) are used **only** to indicate score quality, never decoratively. No gradients, no glassmorphism except on modals/overlays, no neumorphism anywhere. Font: Inter, sentence case everywhere, weights 400/500/600 only. Radius: 10px on cards, 8px on buttons/inputs, full pill on badges.

Everything below is the reasoning and detail behind that paragraph.

---

## 1. Color System

### 1.1 Backgrounds (dark theme, default and only theme for MVP)

| Token | Hex | Use |
|---|---|---|
| `bg-app` | `#0B0B0F` | Page canvas — the base everything sits on |
| `bg-surface-1` | `#15151B` | Cards, list rows, sidebar |
| `bg-surface-2` | `#1C1C24` | Modals, popovers, dropdowns — one step lighter than cards |
| `bg-surface-hover` | `#1E1E26` | Hover state on any clickable card/row |

**Rule:** never go more than 2 steps of elevation deep (app → card → modal). If you need a third level, you've over-nested — flatten the layout instead.

### 1.2 Text

| Token | Hex | Use |
|---|---|---|
| `text-primary` | `#F2F2F4` | Headlines, main numbers, body copy | 
| `text-secondary` | `#9A9AA6` | Captions, labels, supporting lines under a headline |
| `text-muted` | `#5E5E68` | Placeholders, disabled text, timestamps |

Off-white, not pure white — `#F2F2F4` against `#0B0B0F` is high contrast (reads clearly) without the harsh glare of `#FFFFFF` on near-black, which is what makes AI-generated dashboards feel a bit cheap.

### 1.3 Accent — one color, several jobs

| Token | Hex | Use |
|---|---|---|
| `accent` | `#7C5CFC` | Primary buttons, active nav item, links, chart strokes, logo |
| `accent-hover` | `#8F72FF` | Hover/pressed state of the above |
| `accent-muted-bg` | `rgba(124, 92, 252, 0.12)` | Background tint behind accent text/icons (e.g. persona avatar circles) |
| `accent-text-on-tint` | `#B9A6FF` | Text/icon color when sitting on `accent-muted-bg` |

Violet reads as "AI / intelligence / reflection" without you having to explain it — it's the one color allowed to be purely decorative because it *is* the brand.

### 1.4 Semantic — score/status only, never decorative

| Token | Hex (base) | Bg tint | Text-on-tint | Meaning |
|---|---|---|---|---|
| `success` | `#34C77B` | `rgba(52,199,123,0.12)` | `#5FE0A0` | Score ≥ 8 / "excellent" |
| `warning` | `#F0A93B` | `rgba(240,169,59,0.12)` | `#FFC466` | Score 6–7.9 / "needs attention" |
| `danger` | `#EF4C4C` | `rgba(239,76,76,0.12)` | `#FF7A7A` | Score < 6 / "weak" |

**Rule that matters most in this whole doc:** these three colors appear **only** next to a score or status. Never use green/amber/red for a random icon, a decorative highlight, or a fifth nav item. The moment they stop meaning "good/okay/bad," the whole color-coding system stops working as a scanning shortcut for the user.

### 1.5 Borders

| Token | Value | Use |
|---|---|---|
| `border` | `rgba(255,255,255,0.08)` | Default hairline on every card/row |
| `border-strong` | `rgba(255,255,255,0.14)` | Hover/focus state |
| `border-accent` | `#7C5CFC` (2px) | Reserved for exactly one "featured" element per screen — e.g. the recommended practice suggestion — never more than one at a time |

---

## 2. Morphism — where each style goes, precisely

**Base style everywhere: flat.** Cards are a background color + a 1px hairline border. No shadow, no blur, no gradient, no texture. This is not a placeholder state — it's the actual design.

**Glassmorphism — allowed in exactly two places:**
1. The top nav bar / sidebar, if it ever floats over content (e.g. on scroll)
2. Modal backdrops and the recording overlay

Recipe when you do use it: `background: rgba(21,21,27,0.72); backdrop-filter: blur(20px); border: 1px solid rgba(255,255,255,0.08);` — that's it, don't stack it with a shadow too.

**Neumorphism — used nowhere in this product.** Skip it entirely. It relies on low contrast between an element and its background to fake a soft-plastic look, which is exactly what makes buttons hard to distinguish from static content — a real usability cost for a mockup-level visual trend. Don't spend build time on it.

**Shadows — reserved for modals only.** `box-shadow: 0 12px 32px rgba(0,0,0,0.4);` on a modal to lift it off the page. Cards, buttons, and nav items never get a shadow — the border does that job.

**Gradients — none.** Not on buttons, not on backgrounds, not on avatar circles. The one exception: the radar/DNA chart fill can use a single accent color at low opacity (`rgba(124,92,252,0.15)`), which is a fill, not a gradient.

---

## 3. Typography

- **Font:** Inter (fallback: system-ui). One family, no serif, no display font.
- **Case:** sentence case everywhere — "Start new session," never "Start New Session" or "START NEW SESSION." All-caps reads as generic-template AI dashboard.
- **Weights used:** 400 (body/secondary), 500 (labels, buttons, card titles), 600 (page headlines and hero numbers only). Never 700+ — it looks heavy against the flat, restrained background.

| Style | Size | Weight | Use |
|---|---|---|---|
| Display number | 32px | 600 | Overall score on the report/dashboard hero |
| H1 | 24px | 600 | Page title ("Good evening, Aditya") |
| H2 | 18px | 500 | Section titles ("AI audience perspectives") |
| Body | 15px | 400 | Feedback text, transcript, general copy |
| Label/caption | 13px | 500 | Metric labels, timestamps, badges |
| Micro | 12px | 400 | Status tags under a metric ("Needs work") |

---

## 4. Spacing & Shape

- **Spacing scale:** 4 / 8 / 12 / 16 / 24 / 32 / 48px — pick from this list only, don't invent one-off values.
- **Radius:**
  - Cards: 12px
  - Buttons, inputs, dropdowns: 8px
  - Badges/pills (score chips): fully rounded (999px)
  - Avatar circles: fully rounded
- **Card padding:** 16–20px internal padding, never less than 12px.

---

## 5. Iconography

- Outline-style icons only (Tabler, Lucide, or Phosphor outline set) — no filled icons, no duotone, no emoji anywhere in the UI.
- Default color: `text-secondary`. Active/selected state: `accent`.
- Size: 20px in nav/buttons, 16px inline with text.
- One consistent stroke width across the whole icon set — mixing icon libraries is the fastest way to make a UI look unfinished.

---

## 6. Component Rules

**Buttons**
- Primary: `accent` fill, white/`#F2F2F4` text — one per screen, reserved for the single most important action ("New session")
- Secondary: transparent bg, `border` outline, `text-primary` — everything else
- Never more than one primary button visible at once

**Score badge / chip**
- Pill shape, semantic bg tint + semantic text-on-tint color from section 1.4
- Number only, no decimal-heavy formatting beyond one decimal place (`8.7`, not `8.70` or `8.734`)

**Persona avatar**
- Initials only (not photos), `accent-muted-bg` circle, `accent-text-on-tint` letter — consistent across every persona so it scales to any number of personas without needing new artwork

**Metric card**
- `bg-surface-1`, 12px radius, no border needed if it's inside a grid with consistent gaps
- Label (13px/500/secondary) → big number (24–32px/600/primary) → optional one-line status in semantic color (12px)

**Nav (sidebar)**
- `bg-app` or one shade darker, not `bg-surface-1` — it should recede, not compete with content
- Active item: `accent-muted-bg` background + 3px solid `accent` bar on the left edge (no radius on that side)
- Inactive items: `text-secondary`, icon only in `text-secondary`

**Radar / "Communication DNA" chart**
- This is the one signature visual moment in the product — give it room, don't shrink it into a corner
- Stroke: `accent`, 2px
- Fill: `accent` at 15% opacity
- Axis labels: `text-secondary`, 12px
- Animate the shape drawing in on load (one indulgence worth keeping — it's the "wow" moment, everything else stays restrained so this one thing stands out)

---

## 7. Motion

- Transitions: 150–200ms, ease-out. Nothing bouncy, nothing springy.
- Cards entering view: fade + 8px upward translate, staggered by ~40ms per item if there's a list.
- Score numbers counting up on load is a nice touch (0 → 7.6) — cheap to build, reads as "alive."
- No looping ambient animation (floating orbs, particle backgrounds) — it's exactly the kind of decorative motion that reads as generic AI template rather than a designed product.

---

## 8. Accessibility Notes (worth doing, costs nothing extra)

- `text-primary` (#F2F2F4) on `bg-app` (#0B0B0F): contrast ratio is well above WCAG AA — safe for all body text.
- `text-secondary` (#9A9AA6) on `bg-app`: passes AA for normal-size text — fine for captions, don't go lighter than this for anything readable.
- Never convey score status by color alone — the number and a one-word label ("Excellent" / "Needs work") always accompany the color, exactly as shown in the mockup earlier in this conversation. This also means the product still works for colorblind users.

---

## 9. Quick Do / Don't

| Do | Don't |
|---|---|
| One accent color, used deliberately | Five colors because they're "nice" |
| Flat cards with hairline borders | Drop shadows on every card |
| Color-code scores only | Color-code icons/nav/decoration |
| Sentence case | ALL CAPS or Title Case labels |
| One signature visual (radar chart) | Five competing "wow" effects |
| Glass blur on 1–2 overlays only | Glassmorphism on every card |
| Initials-based avatars | Stock/AI face photos for personas |
