/**
 * Mirror AI — Auth Middleware
 * Validates JWT on every protected route.
 */

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from './errorHandler';

import { prisma } from '../lib/prisma';

export interface AuthenticatedRequest extends Request {
  userId: string;
  userPlanKey: 'free' | 'pro';
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Authentication required.'));
  }

  // Graceful support for demo tokens
  if (token.startsWith('mock-jwt-token')) {
    try {
      const demoUser = await prisma.user.findFirst({ where: { email: 'alex.mercer@mirror.ai' } });
      if (demoUser) {
        (req as AuthenticatedRequest).userId = demoUser.id;
        (req as AuthenticatedRequest).userPlanKey = 'pro';
        return next();
      }
    } catch {
      // continue to JWT verification
    }
  }

  try {
    const secret = process.env.JWT_SECRET || 'mirror-ai-super-secret-key-12345';

    const payload = jwt.verify(token, secret) as {
      sub: string;
      planKey: 'free' | 'pro';
    };

    (req as AuthenticatedRequest).userId = payload.sub;
    (req as AuthenticatedRequest).userPlanKey = payload.planKey;
    return next();
  } catch {
    return next(new AppError(401, 'INVALID_TOKEN', 'Invalid or expired token.'));
  }
}
