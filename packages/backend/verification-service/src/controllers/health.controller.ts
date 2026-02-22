import { Controller, Get, Res } from '@nestjs/common';
import { Response } from 'express';
import { LoggerService } from '@verification/shared';

@Controller('health')
export class HealthController {
  private readonly logger: LoggerService;

  constructor() {
    this.logger = new LoggerService('HealthController');
  }

  @Get()
  async check(@Res() res: Response) {
    const health = {
      status: 'ok',
      service: 'verification-service',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
    };

    res.status(200).json(health);
  }

  @Get('live')
  async liveness(@Res() res: Response) {
    res.status(200).json({ status: 'alive' });
  }

  @Get('ready')
  async readiness(@Res() res: Response) {
    res.status(200).json({ status: 'ready' });
  }
}
