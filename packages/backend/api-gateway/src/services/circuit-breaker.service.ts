import { Injectable } from '@nestjs/common';
import { LoggerService } from '@verification/shared';

export interface CircuitBreakerState {
  state: 'CLOSED' | 'OPEN' | 'HALF_OPEN';
  failureCount: number;
  successCount: number;
  lastFailureTime?: Date;
  resetTimeout?: NodeJS.Timeout;
}

@Injectable()
export class CircuitBreakerService {
  private readonly states: Map<string, CircuitBreakerState> = new Map();
  private readonly failureThreshold: number = 20;
  private readonly successThreshold: number = 2;
  private readonly timeout: number = 30000; // 30 seconds
  private readonly logger: LoggerService;

  constructor() {
    this.logger = new LoggerService('CircuitBreakerService');
  }

  canPass(serviceName: string): boolean {
    const state = this.getState(serviceName);

    if (state.state === 'CLOSED') {
      return true;
    }

    if (state.state === 'OPEN') {
      const timeSinceLastFailure = Date.now() - (state.lastFailureTime?.getTime() || 0);
      if (timeSinceLastFailure > this.timeout) {
        this.logger.info(`Circuit breaker transitioning to HALF_OPEN for ${serviceName}`, {
          service: 'CircuitBreakerService',
          serviceName,
        });
        state.state = 'HALF_OPEN';
        state.successCount = 0;
        return true;
      }
      return false;
    }

    if (state.state === 'HALF_OPEN') {
      return true;
    }

    return false;
  }

  recordSuccess(serviceName: string): void {
    const state = this.getState(serviceName);
    state.failureCount = 0;

    if (state.state === 'HALF_OPEN') {
      state.successCount++;
      if (state.successCount >= this.successThreshold) {
        this.logger.info(`Circuit breaker CLOSED for ${serviceName}`, {
          service: 'CircuitBreakerService',
          serviceName,
        });
        state.state = 'CLOSED';
        state.successCount = 0;
      }
    }
  }

  recordFailure(serviceName: string): void {
    const state = this.getState(serviceName);
    state.failureCount++;
    state.lastFailureTime = new Date();

    if (state.state === 'CLOSED' && state.failureCount >= this.failureThreshold) {
      this.logger.warn(`Circuit breaker OPEN for ${serviceName}`, {
        service: 'CircuitBreakerService',
        serviceName,
        failureCount: state.failureCount,
      });
      state.state = 'OPEN';
      state.failureCount = 0;
    }

    if (state.state === 'HALF_OPEN') {
      this.logger.warn(`Circuit breaker transitioned to OPEN for ${serviceName}`, {
        service: 'CircuitBreakerService',
        serviceName,
      });
      state.state = 'OPEN';
      state.failureCount = 0;
      state.successCount = 0;
    }
  }

  getState(serviceName: string): CircuitBreakerState {
    if (!this.states.has(serviceName)) {
      this.states.set(serviceName, {
        state: 'CLOSED',
        failureCount: 0,
        successCount: 0,
      });
    }
    return this.states.get(serviceName)!;
  }

  reset(serviceName?: string): void {
    if (serviceName) {
      this.states.delete(serviceName);
    } else {
      this.states.clear();
    }
  }
}
