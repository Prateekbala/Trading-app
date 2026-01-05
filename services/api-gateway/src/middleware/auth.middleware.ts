import { Request, Response, NextFunction } from 'express';
import { authGrpcClient } from '../grpc/auth.client.js';
import { AppError } from './error.middleware.js';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
  };
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('No token provided', 401);
  }

  const token = authHeader.substring(7);

  try {
    const result = await authGrpcClient.validateToken(token);

    if (!result.valid) {
      throw new AppError(result.message || 'Invalid token', 401);
    }

    req.user = {
      userId: result.userId!,
      email: result.email!,
    };

    next();
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError('Authentication failed', 401);
  }
};

export const optionalAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }

  const token = authHeader.substring(7);

  try {
    const result = await authGrpcClient.validateToken(token);

    if (result.valid) {
      req.user = {
        userId: result.userId!,
        email: result.email!,
      };
    }
  } catch {
    // Silent fail for optional auth
  }

  next();
};
