/**
 * Mirror AI — Shared TypeScript Types
 *
 * These types are shared between frontend and backend.
 * All property names match the Component Library and Database Architecture docs exactly.
 */

// ─── Catalog Types ────────────────────────────────────────────────────────────

export type PlanKey = 'free' | 'pro';

export interface Plan {
  id: string;
  key: PlanKey;
  name: string;
  sessionCapMonthly: number | null; // null = unlimited (Pro)
  priceCents: number;
  billingInterval: 'monthly' | 'yearly' | null;
  isActive: boolean;
}

export type ContextKey =
  | 'interview'
  | 'pitch'
  | 'lecture'
  | 'meeting'
  | 'podcast'
  | 'custom';

export interface Context {
  id: string;
  key: ContextKey;
  label: string;
  isActive: boolean;
}

export type PersonaKey =
  | 'teacher'
  | 'investor'
  | 'hr'
  | 'friend'
  | 'ceo'
  | 'beginner'
  | 'general';

export interface Persona {
  id: string;
  key: PersonaKey;
  displayName: string;
  description: string;
  promptVersion: string;
  requiresPro: boolean; // D-10: Investor, CEO, Beginner = Pro-only
  isActive: boolean;
}

export interface Goal {
  id: string;
  key: string;
  label: string;
  isActive: boolean;
}

// ─── User & Auth ──────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  name: string | null;
  planId?: string;
  plan?: Plan;
  tier?: string;
  sessionsUsedThisMonth?: number;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// ─── Session Pipeline ─────────────────────────────────────────────────────────

/** Session status state machine.
 * uploaded → processing → done | failed | cancelled
 * cancelled → (resume) → processing
 */
export type SessionStatus =
  | 'uploaded'
  | 'processing'
  | 'done'
  | 'failed'
  | 'cancelled';

/** Processing stage — used to drive staged status text on the Processing Screen */
export type ProcessingStage =
  | 'transcribing'
  | 'analyzing_metrics'
  | 'analyzing_tone'
  | 'generating_persona_feedback'
  | 'computing_score'
  | 'generating_summary'
  | 'generating_suggestions'
  | 'done';

export interface Session {
  id: string;
  userId: string;
  contextId: string;
  context: Context;
  recordingUrl: string;
  durationSeconds: number;
  status: SessionStatus;
  processingStage: ProcessingStage | null;
  overallScore: number | null;
  verdict: string | null;
  topStrength: string | null;
  topImprovementArea: string | null;
  parentSessionId: string | null; // D-06: reanalysis flow
  createdAt: string;
  updatedAt: string;
}

// ─── Metrics ──────────────────────────────────────────────────────────────────

/** A single highlight range in the transcript text */
export interface HighlightRange {
  start: number; // character offset, inclusive
  end: number;   // character offset, exclusive
  type: 'filler' | 'pause' | 'repeated'; // D-04
}

export interface Metrics {
  id: string;
  sessionId: string;
  transcript: string;
  wpm: number;
  fillerWordCount: number;
  clarityScore: number;
  clarityJustification: string;
  confidenceScore: number;
  confidenceJustification: string;
  // D-05: Extended neutral analysis dimensions for Radar chart
  structureScore: number;
  structureJustification: string;
  engagementScore: number;
  engagementJustification: string;
  authenticityScore: number;
  authenticityJustification: string;
  // D-04: Transcript highlight positions
  highlightRanges: HighlightRange[];
}

// ─── Persona Feedback ─────────────────────────────────────────────────────────

export type CallStatus = 'pending' | 'success' | 'failed';

export interface PersonaFeedback {
  id: string;
  sessionId: string;
  personaId: string;
  persona: Persona;
  feedback: string | null;
  score: number | null;
  focusArea: string | null;
  callStatus: CallStatus;
  retryCount: number;
}

// ─── Suggestions ──────────────────────────────────────────────────────────────

export interface Suggestion {
  id: string;
  sessionId: string;
  text: string;
  sortOrder: number;
}

// ─── Report (composed type for Report Screen) ────────────────────────────────

export interface Report {
  session: Session;
  metrics: Metrics;
  personaFeedback: PersonaFeedback[];
  suggestions: Suggestion[];
  comparison: ComparisonData | null; // null if no prior session with same context
}

export interface ComparisonData {
  priorSessionId: string;
  priorOverallScore: number;
  deltas: {
    overall: number;
    clarity: number;
    confidence: number;
    structure: number;
    engagement: number;
    authenticity: number;
    wpm: number;
    fillerWordCount: number;
  };
}

// ─── Radar Chart ──────────────────────────────────────────────────────────────

/** D-05: Approved radar chart axes */
export interface RadarChartData {
  clarity: number;
  confidence: number;
  structure: number;
  engagement: number;
  authenticity: number;
}

// ─── Retention ────────────────────────────────────────────────────────────────

export interface Milestone {
  id: string;
  userId: string;
  sessionId: string;
  metric: string;
  changePercent: number;
  description: string;
  createdAt: string;
}

export type RecommendationStatus = 'active' | 'dismissed' | 'acted_on';

export interface Recommendation {
  id: string;
  userId: string;
  sessionId: string;
  text: string;
  rationale: string;
  status: RecommendationStatus;
  createdAt: string;
}

// ─── Progress ─────────────────────────────────────────────────────────────────

export type ProgressMetric =
  | 'overall_score'
  | 'clarity'
  | 'confidence'
  | 'structure'
  | 'engagement'
  | 'authenticity'
  | 'wpm'
  | 'filler_word_count';

export interface ProgressDataPoint {
  sessionId: string;
  date: string;
  value: number;
}

export interface ProgressData {
  metric: ProgressMetric;
  dataPoints: ProgressDataPoint[];
  milestones: Milestone[];
}

// ─── API Response Wrappers ────────────────────────────────────────────────────

export interface ApiSuccess<T> {
  data: T;
  error: null;
}

export interface ApiError {
  data: null;
  error: {
    code: string;
    message: string;
    statusCode: number;
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// ─── Session List (History) ───────────────────────────────────────────────────

export interface SessionListItem {
  id: string;
  context: Context;
  overallScore: number | null;
  status: SessionStatus;
  createdAt: string;
  durationSeconds: number;
}
