import { Injectable, NestMiddleware, HttpException, HttpStatus } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { RateLimiterService } from '../services/rate-limiter.service';
import { LoggerService } from '@verification/shared';

@Injectable()
export class RateLimitMiddleware implements NestMiddleware {
  private readonly logger: LoggerService;

  constructor(private rateLimiterService: RateLimiterService) {
    this.logger = new LoggerService('RateLimitMiddleware');
  }

  async use(req: Request, res: Response, next: NextFunction) {
    try {
      const identifier = this.getIdentifier(req);

      if (!this.rateLimiterService.isAllowed(identifier)) {
        this.logger.warn('Rate limit exceeded', {
          service: 'RateLimitMiddleware',
          identifier,
        });

        res.status(HttpStatus.TOO_MANY_REQUESTS).json({
          error: 'Too Many Requests',
          message: 'Rate limit exceeded',
        });
        return;
      }

      const remaining = this.rateLimiterService.getRemainingRequests(identifier);
      res.setHeader('X-RateLimit-Remaining', remaining);

      next();
    } catch (error: any) {
      this.logger.error('Rate limit check failed', error, {
        service: 'RateLimitMiddleware',
      });
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        error: 'Internal Server Error',
      });
    }
  }

  private getIdentifier(req: Request): string {
    const userId = (req as any).user?.id;
    const ip = req.ip || req.connection.remoteAddress || 'unknown';
    return userId || ip;
  }
}
