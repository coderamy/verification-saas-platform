import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

// Controllers
import { BillingController } from './controllers/billing.controller';
import { HealthController } from './controllers/health.controller';

// Services
import { BillingService } from './services/billing.service';
import { StripeService } from './services/stripe.service';

// Entities
import { Subscription } from './entities/subscription.entity';
import { Invoice } from './entities/invoice.entity';
import { PaymentMethod } from './entities/payment-method.entity';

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
                port: config.get('DB_PORT', 5434),
                username: config.get('DB_USERNAME', 'postgres'),
                password: config.get('DB_PASSWORD', 'postgres123'),
                database: config.get('DB_DATABASE', 'billing_db'),
                entities: [Subscription, Invoice, PaymentMethod],
                synchronize: config.get('NODE_ENV') !== 'production',
                logging: config.get('NODE_ENV') !== 'production',
            }),
            inject: [ConfigService],
        }),

        TypeOrmModule.forFeature([Subscription, Invoice, PaymentMethod]),
    ],
    controllers: [BillingController, HealthController],
    providers: [BillingService, StripeService],
})
export class AppModule {}
