import { Controller, Get, Res } from '@nestjs/common';
import { Response } from 'express';

let register: any;
try {
  ({ register } = require('prom-client'));
} catch (e) {
  // prom-client not available, mock register
  register = { metrics: async () => '', contentType: 'text/plain' };
}

@Controller('metrics')
export class MetricsController {
  @Get()
  async metrics(@Res() res: Response) {
    try {
      const metrics = await register.metrics();
      res.set('Content-Type', register.contentType);
      res.end(metrics);
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to generate metrics' });
    }
  }
}
