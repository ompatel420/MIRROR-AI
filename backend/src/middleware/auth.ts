/**
 * Mirror AI — Auth Middleware
 * Validates JWT on every protected route.
 */

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from './errorHandler';

export interface AuthenticatedRequest extends Request {
  userId: string;
  userPlanKey: 'free' | 'pro';
}

export function getJwtSecret(): string {
  // shortcut: falls back to dev secret when JWT_SECRET is unset; require env var before public deploy
  return process.env.JWT_SECRET || 'mirror-ai-super-secret-key-12345';
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Authentication required.'));
  }

  try {
    const payload = jwt.verify(token, getJwtSecret()) as {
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
