/**
 * Mirror AI — Users Routes
 * Implements: Feature Logic §6.2 (Profile, Notifications, Privacy, Paywall)
 */

import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { AuthenticatedRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

export const usersRouter = Router();

const stub = (_req: any, res: any) =>
  res.status(501).json({ data: null, error: { code: 'NOT_IMPLEMENTED', message: 'Coming in Phase 6/13', statusCode: 501 } });

// GET  /api/users/me              — current user profile
usersRouter.get('/me', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as AuthenticatedRequest).userId;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { plan: true }
    });

    if (!user) {
      throw new AppError(404, 'NOT_FOUND', 'User not found');
    }

    res.json({
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        planKey: user.plan.key,
        plan: user.plan,
        tier: user.plan.key.toUpperCase(),
        createdAt: user.createdAt.toISOString(),
      },
      error: null
    });
  } catch (error) {
    next(error);
  }
});

// PUT  /api/users/me              — update profile (name)
usersRouter.put('/me', stub);

// GET  /api/users/me/goals        — get selected goals
usersRouter.get('/me/goals', stub);

// PUT  /api/users/me/goals        — update selected goals (multi-select, D-02)
usersRouter.put('/me/goals', stub);

// GET  /api/users/me/notifications — get notification preferences
usersRouter.get('/me/notifications', stub);

// PUT  /api/users/me/notifications — update notification preferences (auto-save)
usersRouter.put('/me/notifications', stub);

// DELETE /api/users/me           — hard delete account + cascade (D-01)
usersRouter.delete('/me', stub);

// POST /api/users/me/subscribe   — upgrade to Pro
usersRouter.post('/me/subscribe', stub);
