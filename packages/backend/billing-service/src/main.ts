import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import helmet from 'helmet';
import compression from 'compression';


import { LoggerService } from '@verification/shared';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe, VersioningType } from '@nestjs/common';

async function bootstrap() {
    const app = await NestFactory.create(AppModule, {
        bufferLogs: true,
    });

    const configService = app.get(ConfigService);
    const logger = new LoggerService('Billing-Service');

    // Security middleware
    app.use(helmet());

    // Compression
    app.use(compression());

    // Global validation
    app.useGlobalPipes(new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
        transformOptions: {
            enableImplicitConversion: true,
        },
    }));

    // API Versioning
    app.enableVersioning({
        type: VersioningType.URI,
        defaultVersion: '1',
    });

    // CORS configuration
    app.enableCors({
        origin: configService.get('CORS_ORIGINS')?.split(',') || [
            'http://localhost:3000',
            'http://localhost:3001',
            'http://localhost:3002',
        ],
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key', 'X-Request-ID'],
        exposedHeaders: ['X-Request-ID'],
    });

    // Global prefix - removed to avoid duplicate /billing/billing paths
    // app.setGlobalPrefix('billing');

    // Graceful shutdown
    app.enableShutdownHooks();

    const port = configService.get('PORT', 5003);
    await app.listen(port, '0.0.0.0');

    logger.info(`Billing Service running on port ${port}`, {
        service: 'Billing-Service',
        environment: configService.get('NODE_ENV'),
        nodeVersion: process.version,
    });
}

bootstrap().catch((error) => {
    console.error('Failed to start Billing Service:', error);
    process.exit(1);
});
