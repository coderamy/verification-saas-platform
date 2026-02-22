import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { LoggerService } from '@verification/shared';

@Injectable()
export class LoggingMiddleware implements NestMiddleware {
  private readonly logger: LoggerService;

  constructor() {
    this.logger = new LoggerService('LoggingMiddleware');
  }

  use(req: Request, res: Response, next: NextFunction) {
    const startTime = Date.now();
    const requestId = req.headers['x-request-id'] as string || 'unknown';

    res.on('finish', () => {
      const duration = Date.now() - startTime;
      const level = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';

      const logFn = level === 'error' 
        ? (msg: string, meta: any) => this.logger.error(msg, meta)
        : level === 'warn'
        ? (msg: string, meta: any) => this.logger.warn(msg, meta)
        : (msg: string, meta: any) => this.logger.info(msg, meta);

      logFn(
        `${req.method} ${req.path} ${res.statusCode}`,
        {
          service: 'API-Gateway',
          method: req.method,
          path: req.path,
          statusCode: res.statusCode,
          duration,
          requestId,
          userId: (req as any).user?.id,
          companyId: (req as any).user?.companyId,
        },
      );
    });

    next();
  }
}
