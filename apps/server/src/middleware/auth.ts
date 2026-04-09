import { Request, Response, NextFunction } from 'express';
import pino from 'pino';
import { verifyAccessToken, extractTokenFromHeader } from '../utils/jwt';
import { JWTPayload } from '@drone-platform/types';

const logger = pino();

// Extend Express Request to include user info
declare global {
  namespace Express {
    interface Request {
      userId?: string;
      companyId?: string;
      email?: string;
      roles?: string[];
      user?: JWTPayload;
    }
  }
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader || '');

    if (!token) {
      return res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Missing or invalid authorization token',
        },
        timestamp: new Date().toISOString(),
      });
    }

    const payload = verifyAccessToken(token);

    // Attach user info to request
    req.userId = payload.userId;
    req.companyId = payload.companyId;
    req.email = payload.email;
    req.roles = payload.roles;
    req.user = payload;

    next();
  } catch (error: any) {
    logger.error({ error: error.message }, 'Token verification failed');

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: {
          code: 'TOKEN_EXPIRED',
          message: 'Access token has expired',
        },
        timestamp: new Date().toISOString(),
      });
    }

    res.status(401).json({
      error: {
        code: 'INVALID_TOKEN',
        message: 'Invalid or malformed token',
      },
      timestamp: new Date().toISOString(),
    });
  }
}

export function requireRole(...allowedRoles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.roles || !req.roles.some((role) => allowedRoles.includes(role))) {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: `Requires one of roles: ${allowedRoles.join(', ')}`,
        },
        timestamp: new Date().toISOString(),
      });
    }
    next();
  };
}

export function optionalAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader || '');

    if (token) {
      const payload = verifyAccessToken(token);
      req.userId = payload.userId;
      req.companyId = payload.companyId;
      req.email = payload.email;
      req.roles = payload.roles;
      req.user = payload;
    }
  } catch (error) {
    // Silently ignore auth errors for optional auth
  }

  next();
}
