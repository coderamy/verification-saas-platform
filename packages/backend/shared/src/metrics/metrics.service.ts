import * as client from 'prom-client';
import { Registry, Counter, Histogram, Gauge } from 'prom-client';

export class MetricsService {
    private register: Registry;
    private serviceName: string;

    // HTTP Metrics
    private httpRequestsTotal: Counter<string>;
    private httpRequestDuration: Histogram<string>;
    private httpRequestSize: Histogram<string>;
    private httpResponseSize: Histogram<string>;
    private activeConnections: Gauge<string>;

    // Business Metrics
    private verificationsTotal: Counter<string>;
    private verificationDuration: Histogram<string>;
    private verificationErrors: Counter<string>;
    private queueJobsTotal: Gauge<string>;
    private cacheHits: Counter<string>;
    private cacheMisses: Counter<string>;

    // Database Metrics
    private dbQueryDuration: Histogram<string>;
    private dbConnections: Gauge<string>;
    private dbErrors: Counter<string>;

    constructor(serviceName: string) {
        this.serviceName = serviceName;
        this.register = new client.Registry();

        // Set default labels
        this.register.setDefaultLabels({
            app: 'email-verification',
            service: serviceName,
            environment: process.env.NODE_ENV || 'development'
        });

        this.initializeMetrics();
        this.collectDefaultMetrics();
    }

    private initializeMetrics() {
        // HTTP Metrics
        this.httpRequestsTotal = new client.Counter({
            name: 'http_requests_total',
            help: 'Total number of HTTP requests',
            labelNames: ['method', 'route', 'status_code'],
            registers: [this.register]
        });

        this.httpRequestDuration = new client.Histogram({
            name: 'http_request_duration_seconds',
            help: 'HTTP request duration in seconds',
            labelNames: ['method', 'route'],
            buckets: [0.01, 0.05, 0.1, 0.5, 1, 2, 5, 10],
            registers: [this.register]
        });

        this.httpRequestSize = new client.Histogram({
            name: 'http_request_size_bytes',
            help: 'HTTP request size in bytes',
            labelNames: ['method', 'route'],
            buckets: [100, 1000, 10000, 100000, 1000000, 10000000],
            registers: [this.register]
        });

        this.httpResponseSize = new client.Histogram({
            name: 'http_response_size_bytes',
            help: 'HTTP response size in bytes',
            labelNames: ['method', 'route'],
            buckets: [100, 1000, 10000, 100000, 1000000, 10000000],
            registers: [this.register]
        });

        this.activeConnections = new client.Gauge({
            name: 'http_active_connections',
            help: 'Number of active HTTP connections',
            registers: [this.register]
        });

        // Business Metrics
        this.verificationsTotal = new client.Counter({
            name: 'verifications_total',
            help: 'Total number of email verifications',
            labelNames: ['company_id', 'status', 'type'],
            registers: [this.register]
        });

        this.verificationDuration = new client.Histogram({
            name: 'verification_duration_seconds',
            help: 'Email verification duration in seconds',
            labelNames: ['provider'],
            buckets: [0.1, 0.5, 1, 2, 5, 10],
            registers: [this.register]
        });

        this.verificationErrors = new client.Counter({
            name: 'verification_errors_total',
            help: 'Total number of verification errors',
            labelNames: ['company_id', 'error_type'],
            registers: [this.register]
        });

        this.queueJobsTotal = new client.Gauge({
            name: 'queue_jobs_total',
            help: 'Total number of jobs in queue',
            labelNames: ['queue', 'status'],
            registers: [this.register]
        });

        this.cacheHits = new client.Counter({
            name: 'cache_hits_total',
            help: 'Total number of cache hits',
            labelNames: ['cache_name'],
            registers: [this.register]
        });

        this.cacheMisses = new client.Counter({
            name: 'cache_misses_total',
            help: 'Total number of cache misses',
            labelNames: ['cache_name'],
            registers: [this.register]
        });

        // Database Metrics
        this.dbQueryDuration = new client.Histogram({
            name: 'db_query_duration_seconds',
            help: 'Database query duration in seconds',
            labelNames: ['query_type', 'table'],
            buckets: [0.001, 0.01, 0.05, 0.1, 0.5, 1, 2],
            registers: [this.register]
        });

        this.dbConnections = new client.Gauge({
            name: 'db_connections_total',
            help: 'Total number of database connections',
            labelNames: ['state'],
            registers: [this.register]
        });

        this.dbErrors = new client.Counter({
            name: 'db_errors_total',
            help: 'Total number of database errors',
            labelNames: ['error_type'],
            registers: [this.register]
        });
    }

    private collectDefaultMetrics() {
        client.collectDefaultMetrics({
            register: this.register,
            prefix: 'node_',
            labels: { service: this.serviceName }
        });
    }

    // HTTP Metrics
    incrementHttpRequests(method: string, route: string, statusCode: number) {
        this.httpRequestsTotal.inc({ method, route, status_code: statusCode });
    }

    observeHttpRequestDuration(method: string, route: string, duration: number) {
        this.httpRequestDuration.observe({ method, route }, duration);
    }

    observeHttpRequestSize(method: string, route: string, size: number) {
        this.httpRequestSize.observe({ method, route }, size);
    }

    observeHttpResponseSize(method: string, route: string, size: number) {
        this.httpResponseSize.observe({ method, route }, size);
    }

    setActiveConnections(count: number) {
        this.activeConnections.set(count);
    }

    // Business Metrics
    incrementVerifications(companyId: string, status: string, type: string = 'single') {
        this.verificationsTotal.inc({ company_id: companyId, status, type });
    }

    observeVerificationDuration(provider: string, duration: number) {
        this.verificationDuration.observe({ provider }, duration);
    }

    incrementVerificationErrors(companyId: string, errorType: string) {
        this.verificationErrors.inc({ company_id: companyId, error_type: errorType });
    }

    setQueueJobs(queue: string, status: string, count: number) {
        this.queueJobsTotal.set({ queue, status }, count);
    }

    incrementCacheHit(cacheName: string) {
        this.cacheHits.inc({ cache_name: cacheName });
    }

    incrementCacheMiss(cacheName: string) {
        this.cacheMisses.inc({ cache_name: cacheName });
    }

    // Database Metrics
    observeDbQueryDuration(queryType: string, table: string, duration: number) {
        this.dbQueryDuration.observe({ query_type: queryType, table }, duration);
    }

    setDbConnections(state: string, count: number) {
        this.dbConnections.set({ state }, count);
    }

    incrementDbErrors(errorType: string) {
        this.dbErrors.inc({ error_type: errorType });
    }

    // Registry
    getMetrics() {
        return this.register.metrics();
    }

    getContentType() {
        return this.register.contentType;
    }
}