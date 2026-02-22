import { Controller, Post, Get, Body, Param, Query, Req, Res, UseGuards, HttpException, HttpStatus } from '@nestjs/common';
import { Response, Request } from 'express';
import { BillingService } from '../services/billing.service';
import { LoggerService } from '@verification/shared';
import { CreateSubscriptionDto, CreatePaymentMethodDto } from '../dto/billing.dto';

@Controller('billing')
export class BillingController {
  private readonly logger: LoggerService;

  constructor(
    private billingService: BillingService,
  ) {
    this.logger = new LoggerService('BillingController');
  }

  @Post('subscription')
  async createSubscription(@Body() body: CreateSubscriptionDto, @Req() req: Request, @Res() res: Response) {
    try {
      const result = await this.billingService.createSubscription(
        body.companyId,
        body.planId,
        body.paymentMethodId,
      );
      res.status(HttpStatus.CREATED).json(result);
    } catch (error: any) {
      this.logger.error('Create subscription error', error, { service: 'BillingController' });
      res.status(error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR).json({
        error: error.message || 'Failed to create subscription',
      });
    }
  }

  @Get('subscription/:companyId')
  async getSubscription(@Param('companyId') companyId: string, @Req() req: Request, @Res() res: Response) {
    try {
      const result = await this.billingService.getSubscription(companyId);
      res.status(HttpStatus.OK).json(result);
    } catch (error: any) {
      res.status(HttpStatus.NOT_FOUND).json({
        error: 'Subscription not found',
      });
    }
  }

  @Post('payment-method')
  async addPaymentMethod(@Body() body: CreatePaymentMethodDto, @Req() req: Request, @Res() res: Response) {
    try {
      const result = await this.billingService.addPaymentMethod(body.companyId, body.token);
      res.status(HttpStatus.CREATED).json(result);
    } catch (error: any) {
      this.logger.error('Add payment method error', error, { service: 'BillingController' });
      res.status(error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR).json({
        error: error.message || 'Failed to add payment method',
      });
    }
  }

  @Get('invoices/:companyId')
  async getInvoices(@Param('companyId') companyId: string, @Req() req: Request, @Res() res: Response) {
    try {
      const result = await this.billingService.getInvoices(companyId);
      res.status(HttpStatus.OK).json(result);
    } catch (error: any) {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        error: 'Failed to get invoices',
      });
    }
  }
}
