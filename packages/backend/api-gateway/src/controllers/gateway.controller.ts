import { Controller, Get, Post, Put, Patch, Delete, Req, Res, Body, Param } from '@nestjs/common';
import { Request, Response } from 'express';
import { ProxyService } from '../services/proxy.service';
import { LoggerService } from '@verification/shared';

@Controller()
export class GatewayController {
  private readonly logger: LoggerService;

  constructor(private proxyService: ProxyService) {
    this.logger = new LoggerService('GatewayController');
  }

  @Post('api/v1/auth/login')
  async login(@Body() body: any, @Req() req: Request, @Res() res: Response) {
    try {
      const result = await this.proxyService.forwardRequest(
        'auth',
        '/v1/auth/login',
        'POST',
        body,
        req.headers,
      );
      res.status(result.status || 200).json(result.data);
    } catch (error: any) {
      this.logger.error('Login error', error);
      res.status(error.statusCode || 500).json({ error: error.message || 'Login failed' });
    }
  }

  @Post('api/v1/auth/register')
  async register(@Body() body: any, @Req() req: Request, @Res() res: Response) {
    try {
      const result = await this.proxyService.forwardRequest(
        'auth',
        '/v1/auth/register',
        'POST',
        body,
        req.headers,
      );
      res.status(result.status || 200).json(result.data);
    } catch (error: any) {
      this.logger.error('Register error', error);
      res.status(error.statusCode || 500).json({ error: error.message || 'Register failed' });
    }
  }

  @Post('api/v1/auth/refresh')
  async refresh(@Body() body: any, @Req() req: Request, @Res() res: Response) {
    try {
      const result = await this.proxyService.forwardRequest(
        'auth',
        '/v1/auth/refresh',
        'POST',
        body,
        req.headers,
      );
      res.status(result.status || 200).json(result.data);
    } catch (error: any) {
      this.logger.error('Refresh error', error);
      res.status(error.statusCode || 500).json({ error: error.message || 'Refresh failed' });
    }
  }

  @Post('api/v1/auth/logout')
  async logout(@Body() body: any, @Req() req: Request, @Res() res: Response) {
    try {
      const result = await this.proxyService.forwardRequest(
        'auth',
        '/v1/auth/logout',
        'POST',
        body,
        req.headers,
      );
      res.status(result.status || 200).json(result.data);
    } catch (error: any) {
      this.logger.error('Logout error', error);
      res.status(error.statusCode || 500).json({ error: error.message || 'Logout failed' });
    }
  }

  @Get('api/v1/auth/me')
  async getMe(@Req() req: Request, @Res() res: Response) {
    try {
      const result = await this.proxyService.forwardRequest(
        'auth',
        '/v1/auth/me',
        'GET',
        {},
        req.headers,
      );
      res.status(result.status || 200).json(result.data);
    } catch (error: any) {
      this.logger.error('GetMe error', error);
      res.status(error.statusCode || 500).json({ error: error.message || 'Get user failed' });
    }
  }

  @Get('api/v1/auth/google')
  async googleAuth(@Req() req: Request, @Res() res: Response) {
    try {
      const result = await this.proxyService.forwardRequest(
        'auth',
        '/auth/google',
        'GET',
        {},
        req.headers,
      );
      if (result.data?.url) {
        res.redirect(result.data.url);
      } else {
        res.status(result.status || 200).json(result.data);
      }
    } catch (error: any) {
      this.logger.error('Google Auth error', error);
      res.status(error.statusCode || 500).json({ error: error.message || 'Google auth failed' });
    }
  }

  @Get('api/v1/auth/google/callback')
  async googleCallback(@Req() req: Request, @Res() res: Response) {
    try {
      const query = req.query;
      const result = await this.proxyService.forwardRequest(
        'auth',
        '/auth/google/callback',
        'GET',
        query,
        req.headers,
      );
      if (result.data?.url) {
        res.redirect(result.data.url);
      } else {
        res.status(result.status || 200).json(result.data);
      }
    } catch (error: any) {
      this.logger.error('Google callback error', error);
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      res.redirect(`${frontendUrl}/login?error=oauth_failed`);
    }
  }

  @Post('api/v1/:service/*')
  async proxyPost(@Param('service') service: string, @Req() req: Request, @Res() res: Response) {
    try {
      const path = `/v1/${service}/${req.params[0]}`;
      const result = await this.proxyService.forwardRequest(
        service,
        path,
        'POST',
        req.body,
        req.headers,
      );
      res.status(result.statusCode || 200).json(result);
    } catch (error: any) {
      this.logger.error(`Proxy POST error for ${service}`, error);
      res.status(error.statusCode || 500).json({ error: error.message || 'Request failed' });
    }
  }

  @Get('api/v1/:service/*')
  async proxyGet(@Param('service') service: string, @Req() req: Request, @Res() res: Response) {
    try {
      const path = `/v1/${service}/${req.params[0]}`;
      const result = await this.proxyService.forwardRequest(
        service,
        path,
        'GET',
        req.query,
        req.headers,
      );
      res.status(result.status || 200).json(result.data);
    } catch (error: any) {
      this.logger.error(`Proxy GET error for ${service}`, error);
      res.status(error.statusCode || 500).json({ error: error.message || 'Request failed' });
    }
  }

  @Put('api/v1/:service/*')
  async proxyPut(@Param('service') service: string, @Req() req: Request, @Res() res: Response) {
    try {
      const path = `/v1/${service}/${req.params[0]}`;
      const result = await this.proxyService.forwardRequest(
        service,
        path,
        'PUT',
        req.body,
        req.headers,
      );
      res.status(result.statusCode || 200).json(result);
    } catch (error: any) {
      this.logger.error(`Proxy PUT error for ${service}`, error);
      res.status(error.statusCode || 500).json({ error: error.message || 'Request failed' });
    }
  }

  @Patch('api/v1/:service/*')
  async proxyPatch(@Param('service') service: string, @Req() req: Request, @Res() res: Response) {
    try {
      const path = `/v1/${service}/${req.params[0]}`;
      const result = await this.proxyService.forwardRequest(
        service,
        path,
        'PATCH',
        req.body,
        req.headers,
      );
      res.status(result.statusCode || 200).json(result);
    } catch (error: any) {
      this.logger.error(`Proxy PATCH error for ${service}`, error);
      res.status(error.statusCode || 500).json({ error: error.message || 'Request failed' });
    }
  }

  @Delete('api/v1/:service/*')
  async proxyDelete(@Param('service') service: string, @Req() req: Request, @Res() res: Response) {
    try {
      const path = `/v1/${service}/${req.params[0]}`;
      const result = await this.proxyService.forwardRequest(
        service,
        path,
        'DELETE',
        req.body,
        req.headers,
      );
      res.status(result.statusCode || 200).json(result);
    } catch (error: any) {
      this.logger.error(`Proxy DELETE error for ${service}`, error);
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  }
}
