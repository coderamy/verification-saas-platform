import { Controller, Post, Get, Body, Param, Query, Req, Res, UseGuards, HttpException, HttpStatus } from '@nestjs/common';
import { Response, Request } from 'express';
import { VerificationService } from '../services/verification.service';
import { LoggerService } from '@verification/shared';
import { VerifyEmailDto, BatchVerifyDto } from '../dto/verification.dto';

@Controller('verification')
export class VerificationController {
  private readonly logger: LoggerService;

  constructor(
    private verificationService: VerificationService,
  ) {
    this.logger = new LoggerService('VerificationController');
  }

  @Post('verify')
  async verifyEmail(@Body() body: VerifyEmailDto, @Req() req: Request, @Res() res: Response) {
    try {
      const result = await this.verificationService.verifyEmail(body.email);
      res.status(HttpStatus.OK).json(result);
    } catch (error: any) {
      this.logger.error('Email verification error', error, { service: 'VerificationController' });
      res.status(error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR).json({
        error: error.message || 'Verification failed',
      });
    }
  }

  @Post('verify/batch')
  async batchVerify(@Body() body: BatchVerifyDto, @Req() req: Request, @Res() res: Response) {
    try {
      const result = await this.verificationService.batchVerify(body.emails);
      res.status(HttpStatus.OK).json(result);
    } catch (error: any) {
      this.logger.error('Batch verification error', error, { service: 'VerificationController' });
      res.status(error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR).json({
        error: error.message || 'Batch verification failed',
      });
    }
  }

  @Get('status/:id')
  async getStatus(@Param('id') id: string, @Req() req: Request, @Res() res: Response) {
    try {
      const result = await this.verificationService.getStatus(id);
      res.status(HttpStatus.OK).json(result);
    } catch (error: any) {
      res.status(HttpStatus.NOT_FOUND).json({
        error: 'Verification not found',
      });
    }
  }

  @Get('history')
  async getHistory(@Query('companyId') companyId: string, @Req() req: Request, @Res() res: Response) {
    try {
      const result = await this.verificationService.getHistory(companyId);
      res.status(HttpStatus.OK).json(result);
    } catch (error: any) {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        error: 'Failed to get history',
      });
    }
  }
}
