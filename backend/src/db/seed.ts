/**
 * Mirror AI — Database Seed
 * Seeds all catalog tables: plans, contexts, personas, goals
 * Must be run after initial migration: npm run db:seed
 *
 * Implements: Database Architecture §3.1–3.4 + DECISIONS.md D-02, D-09, D-10
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Mirror AI database...');

  // ─── Plans ────────────────────────────────────────────────────────────────
  // D-09: Free = 10 analyses/month. D-10: Pro = unlimited.
  await prisma.plan.upsert({
    where: { key: 'free' },
    update: {},
    create: {
      key: 'free',
      name: 'Free',
      sessionCapMonthly: 10,
      priceCents: 0,
      billingInterval: null,
    },
  });

  await prisma.plan.upsert({
    where: { key: 'pro' },
    update: {},
    create: {
      key: 'pro',
      name: 'Pro',
      sessionCapMonthly: null, // unlimited
      priceCents: 999, // $9.99 — PENDING owner confirmation (PROJECT_STATE §8, Q#1)
      billingInterval: 'monthly',
    },
  });

  console.log('✓ Plans seeded');

  // ─── Contexts ─────────────────────────────────────────────────────────────
  // Implements: Build Map §14 (6 contexts listed)
  const contexts = [
    { key: 'interview', label: 'Interview' },
    { key: 'pitch', label: 'Pitch' },
    { key: 'lecture', label: 'Lecture' },
    { key: 'meeting', label: 'Meeting' },
    { key: 'podcast', label: 'Podcast' },
    { key: 'custom', label: 'Custom' },
  ];

  for (const ctx of contexts) {
    await prisma.context.upsert({
      where: { key: ctx.key },
      update: { label: ctx.label },
      create: ctx,
    });
  }

  console.log('✓ Contexts seeded');

  // ─── Personas ─────────────────────────────────────────────────────────────
  // Implements: Build Map §14 (7 personas)
  // D-10: investor, ceo, beginner = requiresPro: true (Pro-only)
  const personas = [
    {
      key: 'teacher',
      displayName: 'Teacher',
      description: 'Supportive, clarity-focused, attentive to structure',
      requiresPro: false,
    },
    {
      key: 'investor',
      displayName: 'Investor',
      description: 'Skeptical, numbers-focused, looks for ROI signals',
      requiresPro: true, // D-10: Pro-only
    },
    {
      key: 'hr',
      displayName: 'HR',
      description: 'Evaluates professionalism, culture fit, and communication style',
      requiresPro: false,
    },
    {
      key: 'friend',
      displayName: 'Friend',
      description: 'Casual, honest, conversational — cuts through jargon',
      requiresPro: false,
    },
    {
      key: 'ceo',
      displayName: 'CEO',
      description: 'Strategic, busy, wants the big picture fast',
      requiresPro: true, // D-10: Pro-only
    },
    {
      key: 'beginner',
      displayName: 'Beginner',
      description: 'New to the topic, needs clear explanations without assumed knowledge',
      requiresPro: true, // D-10: Pro-only
    },
    {
      key: 'general',
      displayName: 'General Audience',
      description: 'Mixed background, broad public — accessibility and clarity are paramount',
      requiresPro: false,
    },
    {
      key: 'recruiter',
      displayName: 'Recruiter',
      description: 'Hiring & Culture Fit — evaluates executive presence, professionalism, and clarity',
      requiresPro: false,
    },
    {
      key: 'professor',
      displayName: 'Professor',
      description: 'Structure & Arguments — evaluates clarity of thought, depth, and presentation structure',
      requiresPro: false,
    },
    {
      key: 'manager',
      displayName: 'Manager',
      description: 'Execution & Leadership — evaluates actionability, confidence, and leadership presence',
      requiresPro: false,
    },
  ];

  for (const persona of personas) {
    await prisma.persona.upsert({
      where: { key: persona.key },
      update: {
        displayName: persona.displayName,
        description: persona.description,
        requiresPro: persona.requiresPro,
      },
      create: { ...persona, promptVersion: '1.0' },
    });
  }

  console.log('✓ Personas seeded');

  // ─── Goals ────────────────────────────────────────────────────────────────
  // D-02: Goal Picker options confirmed by owner
  const goals = [
    { key: 'job_interview', label: 'Job Interview' },
    { key: 'public_speaking', label: 'Public Speaking' },
    { key: 'startup_pitch', label: 'Startup Pitch' },
    { key: 'teaching', label: 'Teaching' },
    { key: 'podcast', label: 'Podcast' },
  ];

  for (const goal of goals) {
    await prisma.goal.upsert({
      where: { key: goal.key },
      update: { label: goal.label },
      create: goal,
    });
  }

  console.log('✓ Goals seeded');

  // ─── Demo User & Sample Sessions ──────────────────────────────────────────
  const proPlan = await prisma.plan.findUnique({ where: { key: 'pro' } });
  if (proPlan) {
    const passwordHash = await bcrypt.hash('demo1234', 10);
    const demoUser = await prisma.user.upsert({
      where: { email: 'alex.mercer@mirror.ai' },
      update: {},
      create: {
        email: 'alex.mercer@mirror.ai',
        password: passwordHash,
        name: 'Alex Mercer',
        planId: proPlan.id,
      },
    });

    const interviewCtx = await prisma.context.findUnique({ where: { key: 'interview' } });
    if (interviewCtx) {
      const existingSession = await prisma.session.findFirst({ where: { userId: demoUser.id } });
      if (!existingSession) {
        const session = await prisma.session.create({
          data: {
            userId: demoUser.id,
            contextId: interviewCtx.id,
            recordingUrl: 'https://assets.mirror.ai/recordings/demo-interview.webm',
            durationSeconds: 154,
            status: 'done',
            processingStage: 'done',
            overallScore: 86,
            verdict: 'Exceptional executive presence with articulate sentence structure and persuasive cadence.',
            topStrength: 'Persuasive executive cadence and confident pitch projection',
            topImprovementArea: 'Vocal pausing before introducing key quantitative metrics',
            metrics: {
              create: {
                transcript: 'Good morning everyone. In this session, I will walk you through our product architecture and demonstrate how Mirror AI transforms vocal intelligence for leaders.',
                wpm: 142,
                fillerWordCount: 2,
                clarityScore: 8.8,
                clarityJustification: 'Crisp articulation and authoritative tone throughout.',
                confidenceScore: 9.0,
                confidenceJustification: 'Unwavering conviction and steady tonal resonance.',
                structureScore: 8.5,
                structureJustification: 'Logical flow with clear problem-to-solution narrative.',
                engagementScore: 8.9,
                engagementJustification: 'Dynamic intonation that captivated the audience.',
                authenticityScore: 8.7,
                authenticityJustification: 'Genuine, empathetic, and compelling delivery.',
                highlightRanges: '[]',
              },
            },
            suggestions: {
              create: [
                { text: 'Maintain deliberate pauses when transitioning between strategic themes.', sortOrder: 1 },
                { text: 'Project slightly higher volume during final conclusion statements.', sortOrder: 2 },
              ],
            },
          },
        });

        const recruiter = await prisma.persona.findUnique({ where: { key: 'recruiter' } });
        if (recruiter) {
          await prisma.sessionPersona.create({
            data: { sessionId: session.id, personaId: recruiter.id },
          });
          await prisma.personaFeedback.create({
            data: {
              sessionId: session.id,
              personaId: recruiter.id,
              feedback: 'Outstanding composure, professional decorum, and clear articulation suitable for executive leadership.',
              score: 88,
              focusArea: 'Executive Presence',
              callStatus: 'success',
            },
          });
        }
      }
    }
  }

  console.log('✓ Demo User & Sample Sessions seeded');
  console.log('\nDatabase seeded successfully.');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
