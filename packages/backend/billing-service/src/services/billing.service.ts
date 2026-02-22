import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LoggerService } from '@verification/shared';
import { Subscription } from '../entities/subscription.entity';
import { Invoice } from '../entities/invoice.entity';
import { PaymentMethod } from '../entities/payment-method.entity';
import { StripeService } from './stripe.service';

@Injectable()
export class BillingService {
  private readonly logger: LoggerService;

  constructor(
    @InjectRepository(Subscription)
    private subscriptionRepository: Repository<Subscription>,
    @InjectRepository(Invoice)
    private invoiceRepository: Repository<Invoice>,
    @InjectRepository(PaymentMethod)
    private paymentMethodRepository: Repository<PaymentMethod>,
    private stripeService: StripeService,
  ) {
    this.logger = new LoggerService('BillingService');
  }

  async createSubscription(companyId: string, planId: string, paymentMethodId: string): Promise<any> {
    this.logger.info('Creating subscription', { companyId, planId, service: 'BillingService' });

    // Get plan details
    const plan = await this.stripeService.getPlan(planId);
    if (!plan) {
      throw new HttpException('Plan not found', HttpStatus.NOT_FOUND);
    }

    // Create subscription in Stripe
    const stripeSubscription = await this.stripeService.createSubscription(
      companyId,
      planId,
      paymentMethodId,
    );

    // Save subscription to database
    const subscription = this.subscriptionRepository.create({
      companyId,
      planId,
      status: stripeSubscription.status,
      stripeSubscriptionId: stripeSubscription.id,
      currentPeriodStart: new Date(stripeSubscription.current_period_start * 1000),
      currentPeriodEnd: new Date(stripeSubscription.current_period_end * 1000),
    });

    await this.subscriptionRepository.save(subscription);

    return {
      id: subscription.id,
      companyId,
      planId,
      status: subscription.status,
      currentPeriodStart: subscription.currentPeriodStart,
      currentPeriodEnd: subscription.currentPeriodEnd,
    };
  }

  async getSubscription(companyId: string): Promise<Subscription | null> {
    return this.subscriptionRepository.findOne({ where: { companyId } });
  }

  async addPaymentMethod(companyId: string, token: string): Promise<any> {
    this.logger.info('Adding payment method', { companyId, service: 'BillingService' });

    // Create payment method in Stripe
    const stripePaymentMethod = await this.stripeService.createPaymentMethod(token);

    // Save payment method to database
    const paymentMethod = this.paymentMethodRepository.create({
      companyId,
      stripePaymentMethodId: stripePaymentMethod.id,
      brand: stripePaymentMethod.card?.brand,
      last4: stripePaymentMethod.card?.last4,
      expMonth: stripePaymentMethod.card?.exp_month,
      expYear: stripePaymentMethod.card?.exp_year,
    });

    await this.paymentMethodRepository.save(paymentMethod);

    return {
      id: paymentMethod.id,
      brand: paymentMethod.brand,
      last4: paymentMethod.last4,
    };
  }

  async getInvoices(companyId: string): Promise<Invoice[]> {
    return this.invoiceRepository.find({
      where: { companyId },
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }

  async cancelSubscription(companyId: string): Promise<void> {
    const subscription = await this.getSubscription(companyId);
    if (!subscription) {
      throw new HttpException('Subscription not found', HttpStatus.NOT_FOUND);
    }

    await this.stripeService.cancelSubscription(subscription.stripeSubscriptionId);
    
    subscription.status = 'canceled';
    await this.subscriptionRepository.save(subscription);
  }
}
