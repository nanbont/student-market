import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const FIFTEEN_MINUTES = 15 * 60 * 1000;

const limiter = (limit) =>
  rateLimit({
    windowMs: FIFTEEN_MINUTES,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: () => env.NODE_ENV === 'test',
    handler: (req, res, next) =>
      next(new AppError(429, 'TOO_MANY_REQUESTS', 'Too many attempts, try again later')),
  });

export const authLimiter = limiter(20);
export const codeLimiter = limiter(30);
