import { Injectable, NestMiddleware, HttpException, HttpStatus } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../services/auth.service';
import { LoggerService } from '@verification/shared';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  private readonly logger: LoggerService;
  private readonly publicPaths: string[] = [
    '/',
    '/api/health',
    '/api/health/live',
    '/api/health/ready',
    '/api/metrics',
    '/api/v1/auth/login',
    '/api/v1/auth/register',
    '/api/v1/auth/refresh',
  ];




  constructor(
    private authService: AuthService,
    private configService: ConfigService,
  ) {
    this.logger = new LoggerService('AuthMiddleware');
  }

  async use(req: Request, res: Response, next: NextFunction) {
    // Skip authentication for public paths
    const path = req.path;
    
    this.logger.debug('AuthMiddleware checking path', {
      service: 'AuthMiddleware',
      path: path,
      method: req.method,
    });

    if (this.isPublicPath(path)) {
      this.logger.debug('Skipping auth for public path', {
        service: 'AuthMiddleware',
        path: path,
      });
      return next();
    }

    try {

      const token = this.extractToken(req);

      if (!token) {
        throw new HttpException('No token provided', HttpStatus.UNAUTHORIZED);
      }

      const decoded = this.authService.validateToken(token);
      (req as any).user = decoded;
      (req as any).user.companyId = decoded.companyId || decoded.company_id;

      this.logger.debug('Token validated', {
        service: 'AuthMiddleware',
        userId: decoded.id,
        companyId: decoded.companyId,
      });

      next();
    } catch (error: any) {
      this.logger.warn('Authentication failed', {
        service: 'AuthMiddleware',
        error: error.message,
      });
      res.status(HttpStatus.UNAUTHORIZED).json({
        error: 'Unauthorized',
        message: error.message,
      });
    }
  }

  private isPublicPath(path: string): boolean {
    // Normalize path to handle both /api/health and api/health formats
    const normalizedPath = path.startsWith('/') ? path : '/' + path;
    
    const isPublic = this.publicPaths.some(publicPath => {
      // Normalize public path as well
      const normalizedPublicPath = publicPath.startsWith('/') ? publicPath : '/' + publicPath;
      
      // Exact match
      if (normalizedPath === normalizedPublicPath) {
        return true;
      }
      
      // Path starts with public path (for sub-routes)
      if (normalizedPath.startsWith(normalizedPublicPath + '/')) {
        return true;
      }
      
      // Handle wildcard patterns like /api/health/(.*)
      if (normalizedPublicPath.includes('(.*)')) {
        const pattern = normalizedPublicPath.replace('(.*)', '');
        return normalizedPath.startsWith(pattern);
      }
      
      return false;
    });

    this.logger.debug('Public path check', {
      service: 'AuthMiddleware',
      originalPath: path,
      normalizedPath: normalizedPath,
      isPublic: isPublic,
    });

    return isPublic;
  }



  private extractToken(req: Request): string | null {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return null;
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return null;
    }

    return parts[1];
  }
}
