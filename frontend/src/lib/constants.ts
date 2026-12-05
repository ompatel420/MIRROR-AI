/**
 * Mirror AI — App Constants
 * Implements: Convention Registry §4 — single source of truth for all magic values.
 * Use these everywhere — never hardcode persona keys, context keys, or limits.
 */

import type { ContextKey, PersonaKey, ProgressMetric } from '../../../shared/types';

// ─── Persona keys ─────────────────────────────────────────────────────────────
// Implements: Build Map §14 — 7 personas
export const PERSONA_KEYS: PersonaKey[] = [
  'teacher',
  'investor',
  'hr',
  'friend',
  'ceo',
  'beginner',
  'general',
];

// D-10: Pro-only personas
export const PRO_ONLY_PERSONAS: PersonaKey[] = ['investor', 'ceo', 'beginner'];

// Persona selection bounds (D-03)
export const PERSONA_SELECTION_MIN = 2;
export const PERSONA_SELECTION_MAX = 4;

// ─── Context keys ─────────────────────────────────────────────────────────────
// Implements: Build Map §14 — 6 contexts
export const CONTEXT_KEYS: ContextKey[] = [
  'interview',
  'pitch',
  'lecture',
  'meeting',
  'podcast',
  'custom',
];

// ─── Filler words ─────────────────────────────────────────────────────────────
// Implements: Feature Logic §3.3 — regex source of truth for filler detection
// This list is used both server-side (computation) and client-side (transcript highlight)
export const FILLER_WORDS: string[] = [
  'um', 'uh', 'er', 'ah', 'like', 'you know', 'you know what i mean',
  'i mean', 'right', 'okay', 'ok', 'so', 'basically', 'literally',
  'actually', 'honestly', 'clearly', 'obviously', 'kind of', 'sort of',
  'stuff', 'things', 'whatever', 'anyway',
];

// ─── Recording limits ─────────────────────────────────────────────────────────
// D-10: Free = 3 min, Pro = 10 min
export const MAX_RECORDING_SECONDS_FREE = parseInt(
  import.meta.env.VITE_FREE_MAX_RECORDING_SECONDS ?? '180',
  10,
);

export const MAX_RECORDING_SECONDS_PRO = 600; // 10 minutes

// Warning shown when recording approaches limit (seconds before cap)
export const RECORDING_WARNING_THRESHOLD_SECONDS = 30;

// ─── Free plan limits ─────────────────────────────────────────────────────────
// D-09: 10 analyses/month. D-10: history/progress view limits.
export const FREE_SESSION_CAP_MONTHLY = parseInt(
  import.meta.env.VITE_FREE_SESSION_CAP_MONTHLY ?? '10',
  10,
);

export const FREE_HISTORY_LIMIT = parseInt(
  import.meta.env.VITE_FREE_HISTORY_LIMIT ?? '10',
  10,
);

export const FREE_PROGRESS_LIMIT = parseInt(
  import.meta.env.VITE_FREE_PROGRESS_LIMIT ?? '3',
  10,
);

// ─── Pause detection ─────────────────────────────────────────────────────────
// D-04: Gap between words > this threshold counts as a pause highlight
export const PAUSE_THRESHOLD_SECONDS = 0.5;

// ─── Progress metrics ─────────────────────────────────────────────────────────
// Implements: Feature Logic §5.2 — metric switcher
export const PROGRESS_METRICS: { key: ProgressMetric; label: string }[] = [
  { key: 'overall_score', label: 'Overall' },
  { key: 'clarity', label: 'Clarity' },
  { key: 'confidence', label: 'Confidence' },
  { key: 'structure', label: 'Structure' },
  { key: 'engagement', label: 'Engagement' },
  { key: 'authenticity', label: 'Authenticity' },
  { key: 'wpm', label: 'WPM' },
  { key: 'filler_word_count', label: 'Filler Words' },
];

// ─── Radar chart axes ─────────────────────────────────────────────────────────
// D-05: Owner-approved axis set
export const RADAR_AXES: { key: keyof import('../../../shared/types').RadarChartData; label: string }[] = [
  { key: 'clarity', label: 'Clarity' },
  { key: 'confidence', label: 'Confidence' },
  { key: 'structure', label: 'Structure' },
  { key: 'engagement', label: 'Engagement' },
  { key: 'authenticity', label: 'Authenticity' },
];

// ─── Score thresholds ────────────────────────────────────────────────────────
// Implements: Component Library §A6 — score-driven semantic color
export const SCORE_THRESHOLDS = {
  excellent: 8,   // score >= 8 → success (green)
  attention: 6,   // score >= 6 → warning (amber)
                  // score < 6  → danger (red)
} as const;

// ─── Polling ──────────────────────────────────────────────────────────────────
// Processing Screen polls GET /sessions/:id every N ms
export const POLL_INTERVAL_MS = parseInt(
  import.meta.env.VITE_POLL_INTERVAL_MS ?? '2500',
  10,
);

// How long before the client considers processing timed out (90 seconds)
export const POLL_TIMEOUT_MS = 90_000;

// ─── Progress minimum sessions ───────────────────────────────────────────────
// Feature Logic §5.2: < 2 sessions = empty state, not a chart with 1 point
export const PROGRESS_MIN_SESSIONS = 2;
