import { Request, Response, NextFunction } from 'express';
import { createError } from './errorHandler.js';

// Extend Express Request type to include session data
declare module 'express-session' {
  interface SessionData {
    accessToken?: string;
    refreshToken?: string;
    userId?: string;
    userEmail?: string;
    tokenExpiresAt?: number;
    state?: string;
  }
}

export const requireAuth = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.session.accessToken) {
    return next(createError('Authentication required', 401));
  }
  next();
};

export const optionalAuth = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  next();
};
