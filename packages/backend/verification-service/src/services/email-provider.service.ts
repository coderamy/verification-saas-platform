import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { LoggerService } from '@verification/shared';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class EmailProviderService {
  private readonly logger: LoggerService;

  constructor(
    private httpService: HttpService,
    private configService: ConfigService,
  ) {
    this.logger = new LoggerService('EmailProviderService');
  }

  async checkDisposable(email: string): Promise<boolean> {
    const domain = email.split('@')[1];
    
    // List of common disposable email domains
    const disposableDomains = [
      'tempmail.com',
      '10minutemail.com',
      'guerrillamail.com',
      'mailinator.com',
      'throwaway.email',
      'getnada.com',
      'yopmail.com',
      'fakeinbox.com',
    ];

    return disposableDomains.includes(domain.toLowerCase());
  }

  async checkMxRecords(email: string): Promise<boolean> {
    const domain = email.split('@')[1];
    
    // In a real implementation, you would check DNS MX records
    // For now, we simulate the check
    this.logger.debug('Checking MX records', { domain, service: 'EmailProviderService' });
    
    // Simulate MX record check - in production, use dns module or external API
    return domain.includes('.') && domain.length > 3;
  }

  async checkSmtp(email: string): Promise<{ status: string; riskFlags: string[]; riskScore: number }> {
    const domain = email.split('@')[1];
    
    // In a real implementation, you would verify SMTP
    // For now, we simulate the check
    this.logger.debug('Checking SMTP', { email, service: 'EmailProviderService' });
    
    // Simulate SMTP verification
    const riskFlags: string[] = [];
    let status = 'valid';
    let riskScore = 0;

    // Add some randomness for demo purposes
    const hash = email.split('').reduce((a, b) => ((a << 5) - a) + b.charCodeAt(0), 0);
    
    if (hash % 5 === 0) {
      status = 'risky';
      riskFlags.push('catch_all');
      riskScore = 0.5;
    } else if (hash % 7 === 0) {
      status = 'invalid';
      riskFlags.push('smtp_unreachable');
      riskScore = 1.0;
    }

    return { status, riskFlags, riskScore };
  }

  async checkFreeProvider(email: string): Promise<boolean> {
    const domain = email.split('@')[1].toLowerCase();
    
    const freeProviders = [
      'gmail.com',
      'yahoo.com',
      'hotmail.com',
      'outlook.com',
      'aol.com',
      'icloud.com',
      'mail.com',
    ];

    return freeProviders.includes(domain);
  }
}
