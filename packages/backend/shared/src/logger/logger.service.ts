import * as winston from 'winston';
import 'winston-daily-rotate-file';
import { randomUUID } from 'crypto';

export interface LogMetadata {
    service: string;
    traceId?: string;
    userId?: string;
    companyId?: string;
    [key: string]: any;
}

export class LoggerService {
    private logger: winston.Logger;
    private serviceName: string;

    constructor(serviceName: string) {
        this.serviceName = serviceName;
        this.initializeLogger();
    }

    private initializeLogger() {
        const { combine, timestamp, json, errors, printf } = winston.format;

        // Custom format for console
        const consoleFormat = printf(({ level, message, timestamp, service, ...meta }) => {
            return `${timestamp} [${service}] ${level}: ${message} ${Object.keys(meta).length ? JSON.stringify(meta) : ''
                }`;
        });

        // Console transport for development
        const consoleTransport = new winston.transports.Console({
            format: combine(
                errors({ stack: true }),
                timestamp(),
                consoleFormat
            ),
            level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
        });

        // File rotation transport for production
        const fileTransport = new winston.transports.DailyRotateFile({
            filename: 'logs/%DATE%-app.log',
            datePattern: 'YYYY-MM-DD',
            zippedArchive: true,
            maxSize: '20m',
            maxFiles: '14d',
            format: combine(timestamp(), json()),
            level: 'info',
        });

        // Error file transport
        const errorFileTransport = new winston.transports.DailyRotateFile({
            filename: 'logs/%DATE%-error.log',
            datePattern: 'YYYY-MM-DD',
            zippedArchive: true,
            maxSize: '20m',
            maxFiles: '30d',
            level: 'error',
            format: combine(timestamp(), json()),
        });

        this.logger = winston.createLogger({
            level: process.env.LOG_LEVEL || 'info',
            defaultMeta: { service: this.serviceName },
            transports: [
                consoleTransport,
                ...(process.env.NODE_ENV === 'production' ? [fileTransport, errorFileTransport] : [])
            ],
            exitOnError: false,
        });
    }

    info(message: string, meta?: LogMetadata) {
        this.logger.info(message, {
            ...meta,
            traceId: meta?.traceId || randomUUID(),
            timestamp: new Date().toISOString()
        });
    }

    error(message: string, error?: Error, meta?: LogMetadata) {
        this.logger.error(message, {
            ...meta,
            error: error?.message,
            stack: error?.stack,
            traceId: meta?.traceId || randomUUID(),
            timestamp: new Date().toISOString()
        });
    }

    warn(message: string, meta?: LogMetadata) {
        this.logger.warn(message, {
            ...meta,
            traceId: meta?.traceId || randomUUID(),
            timestamp: new Date().toISOString()
        });
    }

    debug(message: string, meta?: LogMetadata) {
        if (process.env.NODE_ENV !== 'production') {
            this.logger.debug(message, {
                ...meta,
                traceId: meta?.traceId || randomUUID(),
                timestamp: new Date().toISOString()
            });
        }
    }

    getWinstonLogger(): winston.Logger {
        return this.logger;
    }
}