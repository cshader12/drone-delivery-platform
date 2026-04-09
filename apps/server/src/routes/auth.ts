import { Router, Request, Response } from 'express';
import pino from 'pino';
import { registerCompany, loginUser, refreshAccessToken } from '../services/auth.service';
import { authMiddleware } from '../middleware/auth';

const router = Router();
const logger = pino();

// POST /api/v1/auth/register
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { companyName, email, password, firstName, lastName } = req.body;

    // Validation
    if (!companyName || !email || !password) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Missing required fields',
          details: {
            required: ['companyName', 'email', 'password'],
          },
        },
        timestamp: new Date().toISOString(),
      });
    }

    // Email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid email format',
        },
        timestamp: new Date().toISOString(),
      });
    }

    // Password validation (minimum 8 characters)
    if (password.length < 8) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Password must be at least 8 characters',
        },
        timestamp: new Date().toISOString(),
      });
    }

    const result = await registerCompany({
      companyName,
      email,
      password,
      firstName,
      lastName,
    });

    res.status(201).json({
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    logger.error({ error: error.message }, 'Registration error');

    if (error.message.includes('already exists')) {
      return res.status(409).json({
        error: {
          code: 'CONFLICT',
          message: error.message,
        },
        timestamp: new Date().toISOString(),
      });
    }

    res.status(500).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An error occurred during registration',
      },
      timestamp: new Date().toISOString(),
    });
  }
});

// POST /api/v1/auth/login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Missing required fields',
          details: {
            required: ['email', 'password'],
          },
        },
        timestamp: new Date().toISOString(),
      });
    }

    const result = await loginUser({ email, password });

    // Set secure refresh token cookie
    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.json({
      data: {
        ...result,
        // Don't expose refresh token in response body
        refreshToken: undefined,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    logger.error({ error: error.message }, 'Login error');

    res.status(401).json({
      error: {
        code: 'INVALID_CREDENTIALS',
        message: error.message,
      },
      timestamp: new Date().toISOString(),
    });
  }
});

// POST /api/v1/auth/refresh
router.post('/refresh', async (req: Request, res: Response) => {
  try {
    // Get refresh token from cookie or body
    const refreshToken = req.cookies.refreshToken || req.body.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Refresh token is missing',
        },
        timestamp: new Date().toISOString(),
      });
    }

    const tokens = await refreshAccessToken(refreshToken);

    // Update refresh token cookie
    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      data: {
        ...tokens,
        refreshToken: undefined, // Don't expose in response
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    logger.error({ error: error.message }, 'Token refresh error');

    res.status(401).json({
      error: {
        code: 'INVALID_REFRESH_TOKEN',
        message: error.message,
      },
      timestamp: new Date().toISOString(),
    });
  }
});

// POST /api/v1/auth/logout
router.post('/logout', (req: Request, res: Response) => {
  res.clearCookie('refreshToken');

  res.json({
    data: { message: 'Logged out successfully' },
    timestamp: new Date().toISOString(),
  });
});

// GET /api/v1/auth/me (Get current user info)
router.get('/me', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();

    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      include: { company: true },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        company: {
          select: {
            id: true,
            name: true,
            subscriptionPlan: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'User not found',
        },
        timestamp: new Date().toISOString(),
      });
    }

    res.json({
      data: user,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    logger.error({ error: error.message }, 'Get user error');

    res.status(500).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch user info',
      },
      timestamp: new Date().toISOString(),
    });
  }
});

export default router;
