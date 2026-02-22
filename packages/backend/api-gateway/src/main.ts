import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';


import { LoggerService } from '@verification/shared';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe, VersioningType } from '@nestjs/common';

async function bootstrap() {
    const app = await NestFactory.create(AppModule, {
        bufferLogs: true,
    });

    const configService = app.get(ConfigService);
    const logger = new LoggerService('API-Gateway');

    // Security middleware
    app.use(helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                styleSrc: ["'self'", "'unsafe-inline'"],
                scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
                imgSrc: ["'self'", "data:", "https:"],
            },
        },
    }));

    // Compression
    app.use(compression());

    // Cookie parser
    app.use(cookieParser());

    // Global validation
    app.useGlobalPipes(new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
        transformOptions: {
            enableImplicitConversion: true,
        },
    }));

    // API Versioning - disabled to avoid conflicts with backend services
    // app.enableVersioning({
    //     type: VersioningType.URI,
    //     defaultVersion: '1',
    // });

    // CORS configuration
    app.enableCors({
        origin: configService.get('CORS_ORIGINS')?.split(',') || [
            'http://localhost:3000',
            'http://localhost:3001',
            'http://localhost:3002',
            'http://localhost:3003',
            'http://localhost:3004',
            'http://localhost:3005',
        ],
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key', 'X-Request-ID'],
        exposedHeaders: ['X-Request-ID'],
    });

    // Global prefix - removed to avoid duplicate /api/api paths
    // app.setGlobalPrefix('api');

    // Graceful shutdown
    app.enableShutdownHooks();

    const port = configService.get('PORT', 5000);
    await app.listen(port, '0.0.0.0');

    logger.info(`API Gateway running on port ${port}`, {
        service: 'API-Gateway',
        environment: configService.get('NODE_ENV'),
        nodeVersion: process.version,
    });
}

bootstrap().catch((error) => {
    console.error('Failed to start API Gateway:', error);
    process.exit(1);
});
