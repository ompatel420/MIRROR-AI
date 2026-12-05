/**
 * Mirror AI Backend — Entry Point
 * Implements: Build Map §11 (API endpoints overview)
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { authRouter } from './routes/auth';
import { sessionsRouter } from './routes/sessions';
import { progressRouter } from './routes/progress';
import { usersRouter } from './routes/users';
import { errorHandler } from './middleware/errorHandler';
import { rateLimiter } from './middleware/rateLimiter';
import { requireAuth } from './middleware/auth';

dotenv.config();

const app = express();
const PORT = process.env.PORT ?? 3001;

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175'],
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(rateLimiter);

// ─── Health Check ──────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Public Routes (no auth required) ─────────────────────────────────────────
app.use('/api/auth', authRouter);

// ─── Protected Routes (auth required) ─────────────────────────────────────────
app.use('/api/sessions', requireAuth, sessionsRouter);
app.use('/api/progress', requireAuth, progressRouter);
app.use('/api/users', requireAuth, usersRouter);

// ─── Error Handler (must be last) ─────────────────────────────────────────────
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Mirror AI backend running on http://localhost:${PORT}`);
});

export default app;
