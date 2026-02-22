import { Injectable, CanActivate, ExecutionContext, HttpException, HttpStatus } from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class RateLimitGuard implements CanActivate {
  private requestCounts: Map<string, number[]> = new Map();
  private ttl = 60000; // 1 minute
  private limit = 100; // requests per minute

  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const identifier = this.getIdentifier(request);

    return this.checkRateLimit(identifier);
  }

  private getIdentifier(request: any): string {
    const userId = request.user?.id;
    const ip = request.ip || request.connection.remoteAddress;
    return userId || ip;
  }

  private checkRateLimit(identifier: string): boolean {
    const now = Date.now();
    const requests = this.requestCounts.get(identifier) || [];

    // Remove old requests
    const validRequests = requests.filter((timestamp) => now - timestamp < this.ttl);

    if (validRequests.length >= this.limit) {
      throw new HttpException('Rate limit exceeded', HttpStatus.TOO_MANY_REQUESTS);
    }

    validRequests.push(now);
    this.requestCounts.set(identifier, validRequests);

    return true;
  }
}
