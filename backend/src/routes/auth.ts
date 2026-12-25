/**
 * Mirror AI — Auth Routes
 * Implements: Feature Logic §1.1 (Sign Up / Login), DECISIONS.md D-01 (password reset)
 */

import { Router, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/errorHandler';
import { getJwtSecret } from '../middleware/auth';
import crypto from 'crypto';

export const authRouter = Router();

const JWT_EXPIRES_IN = '7d'; // Standard for MVP
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const generateToken = (userId: string, planKey: string) => {
  return jwt.sign({ sub: userId, planKey }, getJwtSecret(), { expiresIn: JWT_EXPIRES_IN });
};

// POST /api/auth/signup
authRouter.post('/signup', async (req: Request, res: Response, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';

    if (!EMAIL_RE.test(email) || password.length < 6) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Valid email and password (min 6 characters) are required');
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new AppError(409, 'CONFLICT', 'User already exists');
    }

    // Get the free plan ID
    const freePlan = await prisma.plan.findUnique({ where: { key: 'free' } });
    if (!freePlan) {
      throw new AppError(500, 'SERVER_ERROR', 'Free plan not found in database');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: name || null,
        planId: freePlan.id,
      },
      include: { plan: true },
    });

    const token = generateToken(user.id, user.plan.key);

    res.status(201).json({
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          planKey: user.plan.key,
          plan: user.plan,
          tier: user.plan.key.toUpperCase(),
          createdAt: user.createdAt.toISOString(),
        },
      },
      error: null,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/login
authRouter.post('/login', async (req: Request, res: Response, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Email and password are required');
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { plan: true },
    });

    if (!user) {
      throw new AppError(401, 'UNAUTHORIZED', 'Invalid email or password');
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      throw new AppError(401, 'UNAUTHORIZED', 'Invalid email or password');
    }

    const token = generateToken(user.id, user.plan.key);

    res.json({
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          planKey: user.plan.key,
          plan: user.plan,
          tier: user.plan.key.toUpperCase(),
          createdAt: user.createdAt.toISOString(),
        },
      },
      error: null,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/forgot-password
authRouter.post('/forgot-password', async (req: Request, res: Response, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!EMAIL_RE.test(email)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Valid email is required');
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Don't leak whether user exists for security reasons
      return res.json({ data: { message: 'If an account exists, a reset link has been sent' }, error: null });
    }

    // Generate reset token
    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60), // 1 hour expiry
      }
    });

    // In a real app, send email here. For MVP local, just log it.
    console.log(`[DEV MODE] Password reset link generated: http://localhost:5173/reset-password?token=${token}`);

    res.json({ data: { message: 'If an account exists, a reset link has been sent' }, error: null });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/reset-password
authRouter.post('/reset-password', async (req: Request, res: Response, next) => {
  try {
    const token = typeof req.body?.token === 'string' ? req.body.token : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    
    if (!token || newPassword.length < 6) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Token and new password (min 6 characters) are required');
    }

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const resetTokenRecord = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!resetTokenRecord || resetTokenRecord.usedAt || resetTokenRecord.expiresAt < new Date()) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid or expired reset token');
    }

    // Hash new password and mark token as used
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetTokenRecord.userId },
        data: { password: hashedPassword },
      }),
      prisma.passwordResetToken.update({
        where: { id: resetTokenRecord.id },
        data: { usedAt: new Date() },
      })
    ]);

    res.json({ data: { message: 'Password has been reset successfully' }, error: null });
  } catch (error) {
    next(error);
  }
});
