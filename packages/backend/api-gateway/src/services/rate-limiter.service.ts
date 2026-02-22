import { Injectable } from '@nestjs/common';
import { LoggerService } from '@verification/shared';

@Injectable()
export class RateLimiterService {
  private requestCounts: Map<string, number[]> = new Map();
  private readonly ttl: number = 60000;
  private readonly limit: number = 100;
  private readonly logger: LoggerService;

  constructor() {
    this.logger = new LoggerService('RateLimiterService');
  }


  isAllowed(identifier: string): boolean {
    const now = Date.now();
    const requests = this.requestCounts.get(identifier) || [];

    // Remove old requests
    const validRequests = requests.filter((timestamp) => now - timestamp < this.ttl);

    if (validRequests.length >= this.limit) {
      this.logger.warn(`Rate limit exceeded for ${identifier}`, {
        service: 'RateLimiterService',
        identifier,
        requestCount: validRequests.length,
      });
      return false;
    }

    validRequests.push(now);
    this.requestCounts.set(identifier, validRequests);

    return true;
  }

  getRemainingRequests(identifier: string): number {
    const now = Date.now();
    const requests = this.requestCounts.get(identifier) || [];
    const validRequests = requests.filter((timestamp) => now - timestamp < this.ttl);
    return Math.max(0, this.limit - validRequests.length);
  }

  reset(identifier?: string): void {
    if (identifier) {
      this.requestCounts.delete(identifier);
    } else {
      this.requestCounts.clear();
    }
  }

  size(): number {
    return this.requestCounts.size;
  }
}
