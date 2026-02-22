import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { LoggerService } from '../logger/logger.service';

export interface HttpClientOptions extends AxiosRequestConfig {
    serviceName?: string;
    retries?: number;
    retryDelay?: number;
}

export class HttpClientService {
    private client: AxiosInstance;
    private logger: LoggerService;
    private retries: number;
    private retryDelay: number;

    constructor(options: HttpClientOptions = {}) {
        this.logger = new LoggerService(options.serviceName || 'HTTP-Client');
        this.retries = options.retries || 3;
        this.retryDelay = options.retryDelay || 1000;

        this.client = axios.create({
            timeout: options.timeout || 30000,
            maxRedirects: options.maxRedirects || 5,
            ...options,
        });

        this.setupInterceptors();
    }

    private setupInterceptors() {
        // Request interceptor
        this.client.interceptors.request.use(
            (config) => {
                config.headers['X-Request-ID'] = config.headers['X-Request-ID'] ||
                    Math.random().toString(36).substring(7);

                this.logger.debug(`HTTP ${config.method?.toUpperCase()} ${config.url}`, {
                    service: 'HttpClientService',
                    method: config.method,
                    url: config.url,
                    requestId: config.headers['X-Request-ID'],
                });

                return config;
            },
            (error) => {
                this.logger.error('Request interceptor error', error);
                return Promise.reject(error);
            }
        );

        // Response interceptor
        this.client.interceptors.response.use(
            (response) => {
                this.logger.debug(`HTTP ${response.status} ${response.config.url}`, {
                    service: 'HttpClientService',
                    status: response.status,
                    url: response.config.url,
                    requestId: response.config.headers['X-Request-ID'],
                });
                return response;
            },
            async (error) => {
                const config = error.config;

                if (!config || !config.retry) {
                    config.retry = 0;
                }

                if (config.retry >= this.retries) {
                    this.logger.error(`Max retries reached for ${config.url}`, error);
                    return Promise.reject(error);
                }

                config.retry += 1;

                this.logger.warn(`Retrying request ${config.url} (${config.retry}/${this.retries})`, {
                    service: 'HttpClientService',
                    url: config.url,
                    retry: config.retry,
                    status: error.response?.status,
                });

                const delay = this.retryDelay * Math.pow(2, config.retry - 1);
                await new Promise(resolve => setTimeout(resolve, delay));

                return this.client(config);
            }
        );
    }

    async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
        return this.client.get<T>(url, config);
    }

    async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
        return this.client.post<T>(url, data, config);
    }

    async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
        return this.client.put<T>(url, data, config);
    }

    async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
        return this.client.patch<T>(url, data, config);
    }

    async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
        return this.client.delete<T>(url, config);
    }

    async head<T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
        return this.client.head<T>(url, config);
    }
}