import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import pino from 'pino';
import cookieParser from 'cookie-parser';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';

// Import routes
import authRoutes from './routes/auth';
// import fleetRoutes from './routes/fleet'; // To be created in Phase 2

const app: Express = express();
const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  },
});

// Logger setup
const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: {
    target: 'pino-pretty',
    options: {
      colorize: true,
      singleLine: false,
    },
  },
});

// ==================== MIDDLEWARE ====================

// Trust proxy
app.set('trust proxy', true);

// CORS
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Cookie parsing
app.use(cookieParser());

// Request logging
app.use((req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    logger.info(
      {
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        duration: `${duration}ms`,
        userId: (req as any).userId,
        companyId: (req as any).companyId,
      },
      'HTTP Request'
    );
  });

  next();
});

// ==================== ROUTES ====================

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/v1/auth', authRoutes);
// app.use('/api/v1/fleet', fleetRoutes); // Phase 2

// ==================== ERROR HANDLING ====================

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.path} not found`,
    },
    timestamp: new Date().toISOString(),
  });
});

// Global error handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  logger.error(
    {
      error: err.message,
      stack: err.stack,
      path: req.path,
      method: req.method,
      userId: (req as any).userId,
    },
    'Unhandled error'
  );

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  res.status(statusCode).json({
    error: {
      code: err.code || 'INTERNAL_SERVER_ERROR',
      message,
      ...(process.env.NODE_ENV === 'development' && { details: err.stack }),
    },
    timestamp: new Date().toISOString(),
  });
});

// ==================== WEBSOCKET ====================

io.on('connection', (socket) => {
  logger.info({ socketId: socket.id }, 'WebSocket connected');

  socket.on('join_mission', (missionId: string) => {
    socket.join(`mission:${missionId}`);
    logger.info({ socketId: socket.id, missionId }, 'Joined mission room');
  });

  socket.on('leave_mission', (missionId: string) => {
    socket.leave(`mission:${missionId}`);
    logger.info({ socketId: socket.id, missionId }, 'Left mission room');
  });

  socket.on('disconnect', () => {
    logger.info({ socketId: socket.id }, 'WebSocket disconnected');
  });
});

// Export io instance for route handlers
export { io };

// ==================== START SERVER ====================

const PORT = parseInt(process.env.PORT || '3001', 10);

httpServer.listen(PORT, '0.0.0.0', () => {
  logger.info(
    {
      port: PORT,
      env: process.env.NODE_ENV || 'development',
      apiUrl: process.env.SERVER_URL || `http://localhost:${PORT}`,
    },
    '✅ Server started'
  );
});

// Graceful shutdown
process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully...');
  httpServer.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully...');
  httpServer.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error(
    { reason, promise },
    'Unhandled promise rejection'
  );
});
