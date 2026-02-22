import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { HttpModule } from '@nestjs/axios';

// Controllers
import { AuthController } from './controllers/auth.controller';
import { HealthController } from './controllers/health.controller';

// Services
import { AuthService } from './services/auth.service';
import { UserService } from './services/user.service';

// Entities
import { User } from './entities/user.entity';
import { Session } from './entities/session.entity';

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
                port: config.get('DB_PORT', 5432),
                username: config.get('DB_USERNAME', 'postgres'),
                password: config.get('DB_PASSWORD', 'postgres123'),
                database: config.get('DB_DATABASE', 'auth_db'),
                entities: [User, Session],
                synchronize: config.get('NODE_ENV') !== 'production',
                logging: config.get('NODE_ENV') !== 'production',
            }),
            inject: [ConfigService],
        }),

        TypeOrmModule.forFeature([User, Session]),

        JwtModule.registerAsync({
            useFactory: (config: ConfigService) => ({
                secret: config.get('JWT_SECRET', 'default-secret-key'),
                signOptions: {
                    expiresIn: config.get('JWT_EXPIRES_IN', '1d'),
                },
            }),
            inject: [ConfigService],
        }),

        HttpModule.registerAsync({
            useFactory: (config: ConfigService) => ({
                timeout: 30000,
            }),
            inject: [ConfigService],
        }),
    ],
    controllers: [AuthController, HealthController],
    providers: [AuthService, UserService],
})
export class AppModule {}
