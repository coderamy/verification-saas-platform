import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';

// Controllers
import { VerificationController } from './controllers/verification.controller';
import { HealthController } from './controllers/health.controller';

// Services
import { VerificationService } from './services/verification.service';
import { EmailProviderService } from './services/email-provider.service';

// Entities
import { VerificationRequest } from './entities/verification-request.entity';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '.env',
        }),

        TypeOrmModule.forRootAsync({
            useFactory: (config: ConfigService) => ({
                type: 'postgres',
                host: config.get('DB_HOST', 'localhost'),
                port: config.get('DB_PORT', 5433),
                username: config.get('DB_USERNAME', 'postgres'),
                password: config.get('DB_PASSWORD', 'postgres123'),
                database: config.get('DB_DATABASE', 'verification_db'),
                entities: [VerificationRequest],
                synchronize: config.get('NODE_ENV') !== 'production',
                logging: config.get('NODE_ENV') !== 'production',
            }),
            inject: [ConfigService],
        }),

        TypeOrmModule.forFeature([VerificationRequest]),

        HttpModule.registerAsync({
            useFactory: (config: ConfigService) => ({
                timeout: 30000,
            }),
            inject: [ConfigService],
        }),
    ],
    controllers: [VerificationController, HealthController],
    providers: [VerificationService, EmailProviderService],
})
export class AppModule {}
