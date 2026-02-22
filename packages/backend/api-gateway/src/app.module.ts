import { Module, MiddlewareConsumer, NestModule, RequestMethod } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { RedisModule } from '@liaoliaots/nestjs-redis';
import { JwtModule } from '@nestjs/jwt';
import { HttpModule } from '@nestjs/axios';

// Controllers
import { GatewayController } from './controllers/gateway.controller';
import { HealthController } from './controllers/health.controller';
import { MetricsController } from './controllers/metrics.controller';

// Services
import { ProxyService } from './services/proxy.service';
import { RateLimiterService } from './services/rate-limiter.service';
import { AuthService } from './services/auth.service';
import { CircuitBreakerService } from './services/circuit-breaker.service';

// Middleware
import { AuthMiddleware } from './middleware/auth.middleware';
import { RateLimitMiddleware } from './middleware/rate-limit.middleware';
import { LoggingMiddleware } from './middleware/logging.middleware';
import { RequestIdMiddleware } from '@verification/shared';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '.env',
        }),

        JwtModule.registerAsync({
            useFactory: (config: ConfigService) => ({
                secret: config.get('JWT_SECRET', 'default-secret-key'),
                signOptions: {
                    expiresIn: config.get('JWT_EXPIRES_IN', '1d'),
                },
            }),
            inject: [ConfigService],
        }),

        ThrottlerModule.forRootAsync({
            useFactory: (config: ConfigService) => [
                {
                    ttl: config.get('RATE_LIMIT_TTL', 60) * 1000,
                    limit: config.get('RATE_LIMIT_MAX', 100),
                },
            ],
            inject: [ConfigService],
        }),

        RedisModule.forRootAsync({
            useFactory: (config: ConfigService) => {
                // Parse Redis URL if provided, otherwise use individual settings
                const redisUrl = config.get('REDIS_URL');
                if (redisUrl) {
                    try {
                        const url = new URL(redisUrl);
                        const password = url.password || undefined;
                        return {
                            config: {
                                host: url.hostname || 'redis',
                                port: parseInt(url.port) || 6379,
                                password: password,
                                db: config.get('REDIS_DB', 0),
                                keyPrefix: 'gateway:',
                            },
                        };
                    } catch (e) {
                        // Fallback to regex parsing if URL parsing fails
                        const urlMatch = redisUrl.match(/redis:\/\/(?::([^@]*)@)?([^:]+):(\d+)/);
                        if (urlMatch) {
                            const [, password, host, port] = urlMatch;
                            return {
                                config: {
                                    host: host || 'redis',
                                    port: parseInt(port) || 6379,
                                    password: password || undefined,
                                    db: config.get('REDIS_DB', 0),
                                    keyPrefix: 'gateway:',
                                },
                            };
                        }
                    }
                }
                return {
                    config: {
                        host: config.get('REDIS_HOST', 'redis'),
                        port: config.get('REDIS_PORT', 6379),
                        password: config.get('REDIS_PASSWORD'),
                        db: config.get('REDIS_DB', 0),
                        keyPrefix: 'gateway:',
                    },
                };
            },
            inject: [ConfigService],
        }),



        HttpModule.registerAsync({
            useFactory: (config: ConfigService) => ({
                timeout: 30000,
                maxRedirects: 5,
                maxContentLength: 50 * 1024 * 1024, // 50MB
            }),
            inject: [ConfigService],
        }),
    ],
    controllers: [GatewayController, HealthController, MetricsController],
    providers: [
        ProxyService,
        RateLimiterService,
        AuthService,
        CircuitBreakerService,
        {
            provide: 'SERVICES',
            useFactory: (config: ConfigService) => ({
                auth: config.get('AUTH_SERVICE_URL', 'http://localhost:5001'),
                verification: config.get('VERIFICATION_SERVICE_URL', 'http://localhost:5002'),
                billing: config.get('BILLING_SERVICE_URL', 'http://localhost:5003'),
            }),
            inject: [ConfigService],
        },
    ],
})
export class AppModule implements NestModule {
    configure(consumer: MiddlewareConsumer) {
        consumer
            .apply(RequestIdMiddleware)
            .forRoutes('*');

        consumer
            .apply(LoggingMiddleware)
            .forRoutes('*');

        consumer
            .apply(RateLimitMiddleware)
            .forRoutes('*');

        consumer
            .apply(AuthMiddleware)
            .forRoutes('*');





    }
}
