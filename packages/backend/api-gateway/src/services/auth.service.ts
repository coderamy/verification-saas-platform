import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from '@verification/shared';

@Injectable()
export class AuthService {
  private readonly logger: LoggerService;

  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {
    this.logger = new LoggerService('AuthService');
  }

  validateToken(token: string): any {
    try {
      const secret = this.configService.get('JWT_SECRET');
      return this.jwtService.verify(token, { secret });
    } catch (error: any) {
      this.logger.warn('Token validation failed', {
        service: 'AuthService',
        error: error.message,
      });
      throw new HttpException('Invalid token', HttpStatus.UNAUTHORIZED);
    }
  }

  generateToken(payload: any): string {
    const secret = this.configService.get('JWT_SECRET');
    const expiresIn = this.configService.get('JWT_EXPIRES_IN', '1d');
    
    return this.jwtService.sign(payload, {
      secret,
      expiresIn,
    });
  }
}
