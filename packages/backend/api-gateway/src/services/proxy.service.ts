import { Injectable, HttpException, HttpStatus, Inject, OnModuleInit, Optional } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { LoggerService } from '@verification/shared';
import { CircuitBreakerService } from './circuit-breaker.service';
import { Redis } from 'ioredis';

@Injectable()
export class ProxyService implements OnModuleInit {
  private readonly logger: LoggerService;
  private readonly services: Map<string, string>;
  private readonly redis: Redis | null;

  constructor(
    private httpService: HttpService,
    private configService: ConfigService,
    private circuitBreaker: CircuitBreakerService,
    @Optional() @Inject('REDIS_CLIENT') redis: Redis,
    @Inject('SERVICES') services: Record<string, string>,
  ) {
    this.logger = new LoggerService('API-Gateway-Proxy');
    this.services = new Map(Object.entries(services));
    this.redis = redis;
  }

  onModuleInit() {
    // Module initialization
  }

  async forwardRequest(
    service: string,
    path: string,
    method: string,
    data: any,
    headers: any,
    userId?: string,
    companyId?: string,
  ): Promise<any> {
    const serviceUrl = this.services.get(service);
    
    if (!serviceUrl) {
      throw new HttpException('Service not found', HttpStatus.NOT_FOUND);
    }

    // Check circuit breaker
    if (!this.circuitBreaker.canPass(service)) {
      throw new HttpException('Service temporarily unavailable', HttpStatus.SERVICE_UNAVAILABLE);
    }

    const url = `${serviceUrl}${path}`;
    const startTime = Date.now();
    const requestId = headers['x-request-id'] || Math.random().toString(36).substring(7);

    try {
      // Prepare headers
      const requestHeaders = {
        ...headers,
        'X-User-ID': userId,
        'X-Company-ID': companyId,
        'X-Request-ID': requestId,
        'X-Internal-API-Key': this.configService.get('INTERNAL_API_KEY'),
      };

      // Remove host header to avoid conflicts
      delete requestHeaders.host;
      delete requestHeaders['content-length'];

      // Make request
      let response: any;
      const methodLower = method.toLowerCase();
      
      switch (methodLower) {
        case 'get':
          response = await firstValueFrom(
            this.httpService.get(url, { 
              headers: requestHeaders,
              params: data,
            })
          );
          break;
        case 'post':
          response = await firstValueFrom(
            this.httpService.post(url, data, { 
              headers: requestHeaders,
              maxContentLength: 50 * 1024 * 1024, // 50MB
            })
          );
          break;
        case 'put':
          response = await firstValueFrom(
            this.httpService.put(url, data, { headers: requestHeaders })
          );
          break;
        case 'patch':
          response = await firstValueFrom(
            this.httpService.patch(url, data, { headers: requestHeaders })
          );
          break;
        case 'delete':
          response = await firstValueFrom(
            this.httpService.delete(url, { 
              headers: requestHeaders,
              data: data,
            })
          );
          break;
        default:
          throw new HttpException('Method not allowed', HttpStatus.METHOD_NOT_ALLOWED);
      }

      // Record success in circuit breaker
      this.circuitBreaker.recordSuccess(service);

      const duration = Date.now() - startTime;

      // Log request
      this.logger.info(`Proxy request to ${service}: ${method} ${path}`, {
        service,
        method,
        path,
        duration,
        statusCode: response.status,
        userId,
        companyId,
        requestId,
      });

      // Store in Redis for analytics (optional)
      if (this.redis) {
        await this.redis.lpush(
          `requests:${service}:${new Date().toISOString().split('T')[0]}`,
          JSON.stringify({
            method,
            path,
            status: response.status,
            duration,
            userId,
            companyId,
          })
        );
        await this.redis.expire(`requests:${service}`, 86400); // 24 hours
      }

      return {
        status: response.status,
        data: response.data,
        headers: {
          'X-Request-ID': requestId,
          ...response.headers,
        },
      };

    } catch (error) {
      // Record failure in circuit breaker
      this.circuitBreaker.recordFailure(service);

      const duration = Date.now() - startTime;

      // Log error
      this.logger.error(
        `Proxy request failed to ${service}: ${method} ${path}`,
        error instanceof Error ? error : new Error(error.message),
        {
          service,
          method,
          path,
          duration,
          userId,
          companyId,
          requestId,
          error: error.response?.data || error.message,
          status: error.response?.status,
        }
      );

      if (error.response) {
        throw new HttpException(
          error.response.data,
          error.response.status
        );
      } else if (error.request) {
        throw new HttpException(
          'Service unavailable',
          HttpStatus.SERVICE_UNAVAILABLE
        );
      } else {
        throw new HttpException(
          'Internal server error',
          HttpStatus.INTERNAL_SERVER_ERROR
        );
      }
    }
  }

  async forwardStream(service: string, path: string, file: any, headers: any): Promise<any> {
    const serviceUrl = this.services.get(service);
    
    if (!serviceUrl) {
      throw new HttpException('Service not found', HttpStatus.NOT_FOUND);
    }

    const url = `${serviceUrl}${path}`;
    const requestId = headers['x-request-id'] || Math.random().toString(36).substring(7);

    try {
      const formData = new FormData();
      formData.append('file', new Blob([file.buffer]), file.originalname);

      const response = await firstValueFrom(
        this.httpService.post(url, formData, {
          headers: {
            ...headers,
            'X-Request-ID': requestId,
            'Content-Type': 'multipart/form-data',
          },
          maxContentLength: 100 * 1024 * 1024, // 100MB
          maxBodyLength: 100 * 1024 * 1024, // 100MB
        })
      );

      return {
        status: response.status,
        data: response.data,
        headers: {
          'X-Request-ID': requestId,
          ...response.headers,
        },
      };

    } catch (error) {
      this.logger.error(`Stream proxy failed to ${service}`, error, {
        service,
        path,
        requestId,
      });
      throw error;
    }
  }

  async getServiceHealth(service: string): Promise<boolean> {
    const serviceUrl = this.services.get(service);
    if (!serviceUrl) return false;

    try {
      const response: any = await firstValueFrom(
        this.httpService.get(`${serviceUrl}/health`, {
          timeout: 5000,
        })
      );
      return response.status === 200;
    } catch {
      return false;
    }
  }

  async getServiceMetrics(service: string): Promise<any> {
    const serviceUrl = this.services.get(service);
    if (!serviceUrl) return null;

    try {
      const response: any = await firstValueFrom(
        this.httpService.get(`${serviceUrl}/metrics`, {
          timeout: 5000,
        })
      );
      return response.data;
    } catch {
      return null;
    }
  }
}
