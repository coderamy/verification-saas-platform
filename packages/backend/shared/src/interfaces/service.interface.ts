export interface IServiceConfig {
  name: string;
  url: string;
  timeout?: number;
  retries?: number;
  circuitBreakerThreshold?: number;
}

export interface IHealthCheck {
  status: 'up' | 'down';
  timestamp: Date;
  latency?: number;
  error?: string;
}

export interface IServiceHealth {
  [serviceName: string]: IHealthCheck;
}

export interface IRequest {
  id: string;
  userId?: string;
  companyId?: string;
  timestamp: Date;
  path: string;
  method: string;
  statusCode?: number;
  responseTime?: number;
}

export interface IResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  timestamp: Date;
  requestId: string;
}

export interface IPagedResponse<T> extends IResponse<T[]> {
  pagination?: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}
