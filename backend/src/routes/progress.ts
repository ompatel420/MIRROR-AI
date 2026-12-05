/**
 * Mirror AI — Progress Routes
 * Implements: Feature Logic §5.2 (Growth Chart + Milestones)
 */

import { Router } from 'express';

export const progressRouter = Router();

const stub = (_req: any, res: any) =>
  res.status(501).json({ data: null, error: { code: 'NOT_IMPLEMENTED', message: 'Coming in Phase 12', statusCode: 501 } });

// GET /api/progress?metric=overall_score  — metric progress over time
progressRouter.get('/', stub);

// GET /api/progress/milestones            — earned milestones list
progressRouter.get('/milestones', stub);
