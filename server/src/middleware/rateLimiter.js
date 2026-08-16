import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

/**
 * express-rate-limit keeps counters in memory. That is honest here because the
 * API is deployed as a single long-lived Node process (Render / Railway / Fly).
 * On serverless or multi-instance hosting these counters would reset per
 * instance and the limit would quietly stop meaning anything — that deployment
 * needs an external store instead.
 */
const limitResponse = {
  error: {
    code: 'RATE_LIMITED',
    message: 'Too many requests. Please wait a moment and try again.',
  },
};

/** AI endpoints cost money per call, so they get the tight limit. */
export const aiRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: limitResponse,
  skip: () => env.isTest,
});

/** A looser ceiling so cheap routes cannot be hammered either. */
export const globalRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX * 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: limitResponse,
  skip: () => env.isTest,
});
