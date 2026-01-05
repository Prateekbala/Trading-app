import { Request, Response, NextFunction } from 'express';
import { checkRateLimit } from '../lib/redis.js';
import { AppError } from './error.middleware.js';

export const rateLimiter = (limit: number = 100, windowSeconds: number = 60) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${req.path}:${ip}`;

    const allowed = await checkRateLimit(key, limit, windowSeconds);

    if (!allowed) {
      throw new AppError('Too many requests', 429);
    }

    next();
  };
};
