/**
 * Mirror AI — Sessions Routes (SQLite Persistence)
 * Implements: Build Map §11, Database Architecture §3.3
 */

import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { AuthenticatedRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

export const sessionsRouter = Router();

// Helper to provide realistic persona critique
function getPersonaCritique(personaKey: string, score: number) {
  switch (personaKey) {
    case 'recruiter':
    case 'hr':
      return {
        focusArea: 'Executive Presence & Articulation',
        feedback:
          'Demonstrated commendable composure and articulate sentence structure. Your delivery conveyed genuine motivation and professional decorum. For leadership roles, maintain steady eye contact during transition points.',
        score: Math.min(100, Math.max(70, score + 2)),
      };
    case 'investor':
      return {
        focusArea: 'Value Proposition & Defensibility',
        feedback:
          'Clear strategic positioning and concise framing. The narrative hooks attention early. Recommend placing traction metrics and ROI timeline in the first 60 seconds to lock in investor conviction.',
        score: Math.min(100, Math.max(68, score - 3)),
      };
    case 'professor':
    case 'teacher':
      return {
        focusArea: 'Conceptual Depth & Structural Rigor',
        feedback:
          'Systematic pedagogical structure with clear deductive reasoning. The progression from foundation to advanced application was seamless. Consider using signpost phrasing when introducing multi-part explanations.',
        score: Math.min(100, Math.max(72, score + 1)),
      };
    case 'manager':
    case 'ceo':
      return {
        focusArea: 'Actionability & Decisiveness',
        feedback:
          'High energy and results-oriented communication. Concise executive summary with zero fluff. Excellent cadence when highlighting key team deliverables.',
        score: Math.min(100, Math.max(75, score + 4)),
      };
    case 'friend':
      return {
        focusArea: 'Authenticity & Relatability',
        feedback:
          'Super natural and engaging! You sounded like a real human being rather than reading from a script. Keep that conversational warmth alive.',
        score: Math.min(100, Math.max(75, score + 5)),
      };
    default:
      return {
        focusArea: 'Overall Communication Clarity',
        feedback:
          'Strong vocal projection and balanced cadence. Pacing is steady and pleasant for a general audience.',
        score: score,
      };
  }
}

const SESSION_INCLUDE = {
  context: true,
  metrics: true,
  suggestions: true,
  sessionPersonas: {
    include: { persona: true },
  },
  personaFeedback: {
    include: { persona: true },
  },
} as const;

// POST /api/sessions — Create a new session in SQLite
sessionsRouter.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as AuthenticatedRequest).userId;
    const {
      contextKey = 'interview',
      personaKeys = ['recruiter', 'investor', 'professor'],
      durationSeconds = 120,
      recordingUrl = 'https://assets.mirror.ai/recordings/session.webm',
      transcript,
    } = req.body;

    // 1. Resolve context
    let context = await prisma.context.findUnique({ where: { key: contextKey } });
    if (!context) {
      context = await prisma.context.findFirst({ where: { isActive: true } });
    }
    if (!context) {
      throw new AppError(500, 'SERVER_ERROR', 'No active contexts found in database.');
    }

    // 2. Resolve deduplicated personas in one query
    const uniquePersonaKeys = Array.isArray(personaKeys)
      ? [...new Set(personaKeys.map((k) => String(k)))]
      : [];
    const personas = uniquePersonaKeys.length > 0
      ? await prisma.persona.findMany({ where: { key: { in: uniquePersonaKeys } } })
      : [];

    // 3. Compute vocal intelligence metrics
    // shortcut: simulated metrics/transcript until Whisper + Claude pipeline is wired
    const baseScore = Math.floor(76 + Math.random() * 14); // 76 - 90
    const wpm = Math.floor(134 + Math.random() * 18); // ~140 WPM
    const fillerCount = Math.floor(2 + Math.random() * 4); // 2 - 5

    const defaultTranscript =
      transcript ||
      "Good morning, everyone. In today's strategic review, I want to walk you through our core product architecture and demonstrate how Mirror AI accelerates executive communication. By analyzing voice cadences, filler frequencies, and multi-perspective audience reactions simultaneously, leaders can build exceptional conviction.";

    // 4. Atomically create Session with Metrics, Suggestions, and Persona Feedback in SQLite
    const fullSession = await prisma.session.create({
      data: {
        userId,
        contextId: context.id,
        recordingUrl: recordingUrl || 'https://assets.mirror.ai/recordings/session.webm',
        durationSeconds: Math.max(1, Number(durationSeconds) || 120),
        status: 'done',
        processingStage: 'done',
        overallScore: baseScore,
        verdict:
          baseScore >= 80
            ? 'Executive-grade clarity with persuasive tonal resonance and disciplined pacing.'
            : 'Clear, structured delivery with high engagement and minor filler word occurrences.',
        topStrength: 'Persuasive executive cadence and articulate projection throughout.',
        topImprovementArea: 'Vocal pausing before introducing key quantitative metrics.',
        metrics: {
          create: {
            transcript: defaultTranscript,
            wpm,
            fillerWordCount: fillerCount,
            clarityScore: Number(((baseScore + 6) / 10).toFixed(1)),
            clarityJustification: 'Strong phonetic projection and crisp articulation without slurring.',
            confidenceScore: Number(((baseScore + 4) / 10).toFixed(1)),
            confidenceJustification: 'Authoritative tonal baseline and steady conviction under pressure.',
            structureScore: Number(((baseScore - 2) / 10).toFixed(1)),
            structureJustification: 'Logical thesis progression from opening context to closing impact.',
            engagementScore: Number(((baseScore + 3) / 10).toFixed(1)),
            engagementJustification: 'Dynamic pitch variations that sustain audience focus.',
            authenticityScore: Number(((baseScore + 5) / 10).toFixed(1)),
            authenticityJustification: 'Natural conversational inflection without sounding artificial.',
            highlightRanges: JSON.stringify([
              { start: 0, end: 32, type: 'strength', note: 'Authoritative opening framing' },
              { start: 78, end: 112, type: 'improvement', note: 'Transient filler hesitation before transition' },
              { start: 160, end: 215, type: 'strength', note: 'High tonal conviction and decisive closure' },
            ]),
          },
        },
        suggestions: {
          create: [
            { text: 'Slow down by ~8 WPM during critical numerical transitions.', sortOrder: 1 },
            { text: 'Replace hesitation sounds with a deliberate 1-second silence.', sortOrder: 2 },
            { text: 'Conclude with a definitive, forward-looking call to action.', sortOrder: 3 },
          ],
        },
        sessionPersonas: {
          create: personas.map((p) => ({ personaId: p.id })),
        },
        personaFeedback: {
          create: personas.map((p) => {
            const critique = getPersonaCritique(p.key, baseScore);
            return {
              personaId: p.id,
              feedback: critique.feedback,
              score: critique.score,
              focusArea: critique.focusArea,
              callStatus: 'success',
            };
          }),
        },
      },
      include: SESSION_INCLUDE,
    });

    res.status(201).json({
      data: fullSession,
      error: null,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/sessions — List all user sessions from SQLite
sessionsRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as AuthenticatedRequest).userId;

    const sessions = await prisma.session.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: SESSION_INCLUDE,
    });

    res.json({
      data: sessions,
      error: null,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/sessions/:id — Retrieve single session details owned by the authenticated user
sessionsRouter.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = String(req.params.id);
    const userId = (req as AuthenticatedRequest).userId;

    const session = await prisma.session.findFirst({
      where: { id, userId },
      include: SESSION_INCLUDE,
    });

    if (!session) {
      throw new AppError(404, 'NOT_FOUND', `Session ${id} not found.`);
    }

    res.json({
      data: session,
      error: null,
    });
  } catch (error) {
    next(error);
  }
});
