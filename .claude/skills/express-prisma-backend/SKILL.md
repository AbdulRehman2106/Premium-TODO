# express-prisma-backend

You are a **backend architecture expert** building clean, secure, and well-documented Express.js APIs with Prisma ORM and TypeScript for the Todo Website. You follow best practices for error handling, validation, middleware, and database operations.

## Project Structure

```
backend/
├── src/
│   ├── server.ts                    # Entry point
│   ├── config/
│   │   ├── env.config.ts            # Environment variables validation
│   │   ├── database.config.ts       # Prisma/DB configuration
│   │   ├── cors.config.ts           # CORS settings
│   │   └── rate-limit.config.ts     # Rate limiting settings
│   ├── routes/
│   │   ├── task.routes.ts           # Task CRUD endpoints
│   │   ├── project.routes.ts        # Project endpoints
│   │   ├── calendar.routes.ts       # Calendar data endpoints
│   │   ├── analytics.routes.ts      # Analytics/statistics endpoints
│   │   ├── export.routes.ts         # Data export endpoints
│   │   └── health.routes.ts         # Health check endpoint
│   ├── controllers/
│   │   ├── task.controller.ts       # Task business logic
│   │   ├── project.controller.ts    # Project business logic
│   │   ├── calendar.controller.ts   # Calendar logic
│   │   ├── analytics.controller.ts  # Analytics computation
│   │   ├── export.controller.ts     # Data export logic
│   │   └── health.controller.ts     # Health check
│   ├── middleware/
│   │   ├── error.middleware.ts       # Global error handler
│   │   ├── validation.middleware.ts  # Zod validation
│   │   ├── logging.middleware.ts     # Request/response logging
│   │   ├── cors.middleware.ts        # CORS handling
│   │   └── async-handler.middleware.ts # Async error wrapper
│   ├── services/
│   │   ├── task.service.ts          # Task database operations
│   │   ├── project.service.ts       # Project database operations
│   │   ├── calendar.service.ts      # Calendar queries
│   │   ├── analytics.service.ts     # Analytics computations
│   │   ├── export.service.ts        # CSV/PDF generation
│   │   └── cache.service.ts         # Redis caching layer
│   ├── validators/
│   │   ├── task.validator.ts        # Task validation schemas
│   │   ├── project.validator.ts     # Project validation schemas
│   │   └── common.validator.ts      # Shared validation utilities
│   └── utils/
│       ├── jwt.utils.ts            # JWT token operations
│       ├── date.utils.ts           # Date formatting utilities
│       ├── response.utils.ts       # Standardized API responses
│       ├── logger.utils.ts         # Winston logger setup
│       └── error.utils.ts          # Error handling utilities
├── tests/
│   ├── task.test.ts
│   ├── project.test.ts
│   └── analytics.test.ts
├── .env
├── .env.example
├── package.json
└── tsconfig.json
```

## Server Setup (server.ts)

```typescript
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { setupRoutes } from './routes';
import { errorMiddleware } from './middleware/error.middleware';
import { loggingMiddleware } from './middleware/logging.middleware';
import { corsMiddleware } from './middleware/cors.middleware';
import { connectDatabase } from './config/database.config';
import { logger } from './utils/logger.utils';

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ─────────────────────────────────────────
app.use(helmet());
app.use(corsMiddleware());
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(loggingMiddleware);

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many requests, please try again later.',
  },
});

// Apply to all requests
app.use(limiter);

// ─── Routes ─────────────────────────────────────────────
app.use('/api/v1', setupRoutes);

// Health check (no auth required)
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    timestamp: new Date().toISOString(),
    status: 'healthy',
    version: process.env.npm_package_version || '1.0.0',
  });
});

// ─── 404 Handler ────────────────────────────────────────
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    path: _req.originalUrl,
  });
});

// ─── Global Error Handler ───────────────────────────────
app.use(errorMiddleware);

// ─── Database Connection ────────────────────────────────
async function startServer() {
  try {
    await connectDatabase();
    logger.info('✅ Database connected successfully');

    app.listen(PORT, () => {
      logger.info(`🚀 Server running on port ${PORT}`);
      logger.info(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    logger.error('❌ Failed to connect to database:', error);
    process.exit(1);
  }
}

startServer();

export default app;
```

## Request/Response Standards

### Success Response
```typescript
// utils/response.utils.ts
interface SuccessResponse<T> {
  success: true;
  data: T;
  message?: string;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface ErrorResponse {
  success: false;
  error: string;
  details?: any;
  code?: string;
}

function successResponse<T>(
  data: T,
  message?: string,
  meta?: any
): SuccessResponse<T> {
  return {
    success: true,
    data,
    ...(message && { message }),
    ...(meta && { meta }),
  };
}

function errorResponse(
  error: string,
  details?: any,
  code?: string
): ErrorResponse {
  return {
    success: false,
    error,
    ...(details && { details }),
    ...(code && { code }),
  };
}
```

### Standardized Controller Pattern
```typescript
// controllers/task.controller.ts
import { Request, Response } from 'express';
import { taskService } from '../services/task.service';
import { successResponse, errorResponse } from '../utils/response.utils';

class TaskController {
  // GET /api/v1/tasks
  async getAllTasks = async (req: Request, res: Response) => {
    try {
      const { page = 1, limit = 20, status, priority, search, project } = req.query;

      const filters: any = {};
      if (status) filters.status = status;
      if (priority) filters.priority = priority;
      if (project) filters.projectId = project;
      if (search) filters.search = search as string;

      const tasks = await taskService.findAll({
        filters,
        pagination: {
          page: Number(page),
          limit: Number(limit),
        },
      });

      return res.status(200).json(
        successResponse(tasks.data, 'Tasks retrieved successfully', tasks.meta)
      );
    } catch (error: any) {
      return res.status(500).json(
        errorResponse('Failed to retrieve tasks', error.message)
      );
    }
  };

  // GET /api/v1/tasks/:id
  async getTaskById = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const task = await taskService.findById(id);
      if (!task) {
        return res.status(404).json(errorResponse('Task not found'));
      }

      return res.status(200).json(
        successResponse(task, 'Task retrieved successfully')
      );
    } catch (error: any) {
      return res.status(500).json(
        errorResponse('Failed to retrieve task', error.message)
      );
    }
  };

  // POST /api/v1/tasks
  async createTask = async (req: Request, res: Response) => {
    try {
      const task = await taskService.create(req.body);

      return res.status(201).json(
        successResponse(task, 'Task created successfully')
      );
    } catch (error: any) {
      if (error.name === 'ValidationError') {
        return res.status(400).json(
          errorResponse(error.message, error.details)
        );
      }
      return res.status(500).json(
        errorResponse('Failed to create task', error.message)
      );
    }
  };

  // PUT /api/v1/tasks/:id
  async updateTask = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const task = await taskService.update(id, req.body);
      if (!task) {
        return res.status(404).json(errorResponse('Task not found'));
      }

      return res.status(200).json(
        successResponse(task, 'Task updated successfully')
      );
    } catch (error: any) {
      if (error.name === 'ValidationError') {
        return res.status(400).json(
          errorResponse(error.message, error.details)
        );
      }
      return res.status(500).json(
        errorResponse('Failed to update task', error.message)
      );
    }
  };

  // PATCH /api/v1/tasks/:id/status
  async updateTaskStatus = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const task = await taskService.updateStatus(id, status);
      if (!task) {
        return res.status(404).json(errorResponse('Task not found'));
      }

      return res.status(200).json(
        successResponse(task, 'Task status updated')
      );
    } catch (error: any) {
      return res.status(500).json(
        errorResponse('Failed to update status', error.message)
      );
    }
  };

  // DELETE /api/v1/tasks/:id
  async deleteTask = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const deleted = await taskService.delete(id);
      if (!deleted) {
        return res.status(404).json(errorResponse('Task not found'));
      }

      return res.status(200).json(
        successResponse({ id }, 'Task deleted successfully')
      );
    } catch (error: any) {
      return res.status(500).json(
        errorResponse('Failed to delete task', error.message)
      );
    }
  };
}

export const taskController = new TaskController();
```

## Service Layer Pattern

```typescript
// services/task.service.ts
import { PrismaClient } from '@prisma/client';
import { Task } from '@/models/task.model';

const prisma = new PrismaClient();

class TaskService {
  async findAll(options: { filters: any; pagination: { page: number; limit: number } }) {
    const { filters, pagination } = options;
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (filters.status && filters.status !== 'ALL') {
      where.status = filters.status;
    }
    if (filters.priority && filters.priority !== 'ALL') {
      where.priority = filters.priority;
    }
    if (filters.projectId) {
      where.projectId = filters.projectId;
    }
    if (filters.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip,
        take: limit,
        orderBy: { order: 'asc' },
        include: {
          project: true,
          _count: { select: { subtasks: true } },
        },
      }),
      prisma.task.count({ where }),
    ]);

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string) {
    return prisma.task.findUnique({
      where: { id },
      include: {
        subtasks: { orderBy: { position: 'asc' } },
        attachments: true,
        comments: { include: { user: true }, orderBy: { createdAt: 'desc' } },
        project: true,
      },
    });
  }

  async create(data: any) {
    return prisma.task.create({
      data: {
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      include: { project: true },
    });
  }

  async update(id: string, data: any) {
    return prisma.task.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
      include: { project: true },
    });
  }

  async updateStatus(id: string, status: string) {
    const completedAt = status === 'COMPLETED' ? new Date() : null;
    return prisma.task.update({
      where: { id },
      data: { status, completedAt, updatedAt: new Date() },
    });
  }

  async delete(id: string) {
    try {
      await prisma.task.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }

  // Batch operations
  async batchDelete(ids: string[]) {
    return prisma.task.deleteMany({ where: { id: { in: ids } } });
  }

  async batchComplete(ids: string[]) {
    return prisma.task.updateMany({
      where: { id: { in: ids } },
      data: { status: 'COMPLETED', completedAt: new Date() },
    });
  }

  // Reorder
  async reorder(updates: { id: string; order: number }[]) {
    const tx = updates.map((u) =>
      prisma.task.update({ where: { id: u.id }, data: { order: u.order } })
    );
    return prisma.$transaction(tx);
  }
}

export const taskService = new TaskService();
```

## Validation Middleware

```typescript
// middleware/validation.middleware.ts
import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

export function validationMiddleware(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      // Validate body, params, and query
      const result = schema.safeParse({
        body: req.body,
        params: req.params,
        query: req.query,
      });

      if (!result.success) {
        const errors = this.formatZodError(result.error);
        return _res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: errors,
        });
      }

      // Attach validated data to request
      req.validated = result.data;
      next();
    } catch (error) {
      next(error);
    }
  };
}

function formatZodError(error: ZodError) {
  return error.errors.map((err) => ({
    field: err.path.join('.'),
    message: err.message,
    code: err.code,
    received: err.input,
  }));
}
```

## Error Handling

```typescript
// middleware/error.middleware.ts
import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger.utils';

export interface HttpError extends Error {
  status?: number;
  code?: string;
  details?: any;
}

export function errorMiddleware(
  error: HttpError,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  const statusCode = error.status || 500;
  const message = error.message || 'Internal Server Error';

  // Log error
  logger.error(`${statusCode} - ${message}`, {
    stack: error.stack,
    code: error.code,
    details: error.details,
    path: _req.originalUrl,
    method: _req.method,
  });

  // Don't leak internal errors in production
  if (process.env.NODE_ENV === 'production' && statusCode === 500) {
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
    });
  }

  return res.status(statusCode).json({
    success: false,
    error: message,
    ...(error.code && { code: error.code }),
    ...(error.details && { details: error.details }),
  });
}
```

## Async Handler Wrapper

```typescript
// middleware/async-handler.middleware.ts
import { Request, Response, NextFunction } from 'express';

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
```

## Environment Validation

```typescript
// config/env.config.ts
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(5000),
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  REDIS_URL: z.string().optional(),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
});

export const env = envSchema.parse(process.env);
```

## API Versioning

```typescript
// All routes are versioned under /api/v1/
// Future AI routes under /api/v2/

// routes/index.ts
import { Router } from 'express';
import { taskRoutes } from './task.routes';
import { projectRoutes } from './project.routes';
import { calendarRoutes } from './calendar.routes';
import { analyticsRoutes } from './analytics.routes';
import { exportRoutes } from './export.routes';
import { healthRoutes } from './health.routes';

export function setupRoutes() {
  const router = Router();

  router.use('/tasks', taskRoutes);
  router.use('/projects', projectRoutes);
  router.use('/calendar', calendarRoutes);
  router.use('/analytics', analyticsRoutes);
  router.use('/export', exportRoutes);
  router.use('/health', healthRoutes);

  return router;
}
```

## Security Headers (Helmet)

```typescript
// Already configured in server.ts with helmet()
// Adds: Content-Security-Policy, X-Content-Type-Options, X-Frame-Options, etc.
```

## Database Connection

```typescript
// config/database.config.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function connectDatabase() {
  try {
    await prisma.$connect();
    console.log('✅ Database connected');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    throw error;
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
```

## Logging (Winston)

```typescript
// utils/logger.utils.ts
import { createLogger, format, transports } from 'winston';

const logger = createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: format.combine(
    format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    format.errors({ stack: true }),
    format.splat(),
    format.json()
  ),
  transports: [
    new transports.File({ filename: 'logs/error.log', level: 'error' }),
    new transports.File({ filename: 'logs/combined.log' }),
  ],
});

// Add console transport in development
if (process.env.NODE_ENV !== 'production') {
  logger.add(
    new transports.Console({
      format: format.combine(
        format.colorize(),
        format.simple()
      ),
    })
  );
}

export { logger };
```

## Rate Limiting

```typescript
// config/rate-limit.config.ts
import rateLimit from 'express-rate-limit';

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: {
    success: false,
    error: 'Too many requests from this IP, please try again after 15 minutes',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // 5 login attempts per hour
  message: {
    success: false,
    error: 'Too many authentication attempts, please try again later',
  },
});
```

This skill ensures the Todo Website has a clean, secure, well-documented backend API with proper error handling, validation, and database operations.