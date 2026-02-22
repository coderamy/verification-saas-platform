import { Controller, Post, Body, Get, Put, Delete, Param, Query, Req, Res, UseGuards, HttpException, HttpStatus, Redirect } from '@nestjs/common';
import { Response, Request } from 'express';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../services/auth.service';
import { UserService } from '../services/user.service';
import { LoggerService } from '@verification/shared';
import { LoginDto, RegisterDto, RefreshTokenDto } from '../dto/auth.dto';

@Controller('auth')
export class AuthController {
  private readonly logger: LoggerService;
  private readonly googleClientId: string;
  private readonly googleClientSecret: string;
  private readonly callbackUrl: string;

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private configService: ConfigService,
  ) {
    this.logger = new LoggerService('AuthController');
    this.googleClientId = this.configService.get('GOOGLE_CLIENT_ID') || 'your-google-client-id';
    this.googleClientSecret = this.configService.get('GOOGLE_CLIENT_SECRET') || 'your-google-client-secret';
    this.callbackUrl = this.configService.get('GOOGLE_CALLBACK_URL') || 'http://localhost:5000/api/v1/auth/google/callback';
  }

  @Get('google')
  @Redirect()
  async googleAuth() {
    const scopes = [
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/userinfo.profile',
    ];
    
    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${this.googleClientId}&redirect_uri=${encodeURIComponent(this.callbackUrl)}&response_type=code&scope=${encodeURIComponent(scopes.join(' '))}&access_type=offline`;
    
    return { url: googleAuthUrl };
  }

  @Get('google/callback')
  async googleCallback(@Query('code') code: string, @Req() req: Request, @Res() res: Response) {
    try {
      // Exchange authorization code for tokens
      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: this.googleClientId,
          client_secret: this.googleClientSecret,
          code,
          grant_type: 'authorization_code',
          redirect_uri: this.callbackUrl,
        }),
      });

      const tokens = await tokenResponse.json() as any;

      // Get user info from Google
      const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });

      const googleUser = await userInfoResponse.json() as any;

      // Check if user exists or create new one
      let user = await this.userService.findByEmail(googleUser.email);
      
      if (!user) {
        // Create new user
        const bcrypt = require('bcrypt');
        const hashedPassword = await bcrypt.hash(googleUser.id, 10);
        
        user = await this.userService.create({
          email: googleUser.email,
          password: hashedPassword,
          name: googleUser.name,
          companyId: null,
        });
      }

      // Generate JWT tokens
      const authTokens = await this.authService.generateTokens({
        id: user.id,
        email: user.email,
        companyId: user.companyId,
      });

      // Redirect to frontend with tokens
      const frontendUrl = this.configService.get('FRONTEND_URL') || 'http://localhost:3000';
      const redirectUrl = `${frontendUrl}/auth/callback?accessToken=${authTokens.accessToken}&refreshToken=${authTokens.refreshToken}`;
      
      res.redirect(redirectUrl);
    } catch (error: any) {
      this.logger.error('Google OAuth callback error', error, { service: 'AuthController' });
      const frontendUrl = this.configService.get('FRONTEND_URL') || 'http://localhost:3000';
      res.redirect(`${frontendUrl}/login?error=oauth_failed`);
    }
  }

  @Post('login')
  async login(@Body() body: LoginDto, @Req() req: Request, @Res() res: Response) {
    try {
      const result = await this.authService.login(body.email, body.password);
      res.status(HttpStatus.OK).json(result);
    } catch (error: any) {
      this.logger.error('Login error', error, { service: 'AuthController' });
      res.status(error.statusCode || HttpStatus.UNAUTHORIZED).json({
        error: error.message || 'Login failed',
      });
    }
  }

  @Post('register')
  async register(@Body() body: RegisterDto, @Req() req: Request, @Res() res: Response) {
    try {
      const result = await this.authService.register(body);
      res.status(HttpStatus.CREATED).json(result);
    } catch (error: any) {
      this.logger.error('Register error', error, { service: 'AuthController' });
      res.status(error.statusCode || HttpStatus.BAD_REQUEST).json({
        error: error.message || 'Registration failed',
      });
    }
  }

  @Post('refresh')
  async refresh(@Body() body: RefreshTokenDto, @Req() req: Request, @Res() res: Response) {
    try {
      const result = await this.authService.refreshToken(body.refreshToken);
      res.status(HttpStatus.OK).json(result);
    } catch (error: any) {
      this.logger.error('Refresh token error', error, { service: 'AuthController' });
      res.status(error.statusCode || HttpStatus.UNAUTHORIZED).json({
        error: error.message || 'Token refresh failed',
      });
    }
  }

  @Post('logout')
  async logout(@Req() req: Request, @Res() res: Response) {
    try {
      const token = req.headers.authorization?.split(' ')[1];
      await this.authService.logout(token);
      res.status(HttpStatus.OK).json({ message: 'Logged out successfully' });
    } catch (error: any) {
      this.logger.error('Logout error', error, { service: 'AuthController' });
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        error: 'Logout failed',
      });
    }
  }

  @Get('me')
  async getCurrentUser(@Req() req: Request, @Res() res: Response) {
    try {
      const token = req.headers.authorization?.split(' ')[1];
      const user = await this.authService.validateToken(token);
      res.status(HttpStatus.OK).json(user);
    } catch (error: any) {
      res.status(HttpStatus.UNAUTHORIZED).json({
        error: 'Unauthorized',
      });
    }
  }
}
