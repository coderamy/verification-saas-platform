import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LoggerService } from '@verification/shared';
import { VerificationRequest } from '../entities/verification-request.entity';
import { EmailProviderService } from './email-provider.service';

@Injectable()
export class VerificationService {
  private readonly logger: LoggerService;

  constructor(
    @InjectRepository(VerificationRequest)
    private verificationRepository: Repository<VerificationRequest>,
    private emailProvider: EmailProviderService,
  ) {
    this.logger = new LoggerService('VerificationService');
  }

  async verifyEmail(email: string): Promise<any> {
    this.logger.info('Verifying email', { email, service: 'VerificationService' });

    // Check if email is valid format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return {
        email,
        status: 'invalid',
        valid: false,
        reason: 'Invalid email format',
      };
    }

    // Create verification request record
    const verification = this.verificationRepository.create({
      email,
      status: 'pending',
    });
    await this.verificationRepository.save(verification);

    // Check disposable email
    const isDisposable = await this.emailProvider.checkDisposable(email);
    if (isDisposable) {
      verification.status = 'risky';
      verification.riskScore = 0.7;
      verification.details = { riskFlags: ['disposable'] };
      await this.verificationRepository.save(verification);
      return {
        email,
        status: 'risky',
        valid: false,
        reason: 'Disposable email provider',
        verificationId: verification.id,
      };
    }

    // Check MX records
    const hasMx = await this.emailProvider.checkMxRecords(email);
    if (!hasMx) {
      verification.status = 'invalid';
      verification.riskScore = 1.0;
      verification.details = { riskFlags: ['no_mx'] };
      await this.verificationRepository.save(verification);
      return {
        email,
        status: 'invalid',
        valid: false,
        reason: 'No MX records found',
        verificationId: verification.id,
      };
    }

    // Check SMTP (catch-all)
    const smtpResult = await this.emailProvider.checkSmtp(email);
    verification.status = smtpResult.status;
    verification.riskScore = smtpResult.riskScore || 0;
    verification.details = { riskFlags: smtpResult.riskFlags || [] };
    await this.verificationRepository.save(verification);

    return {
      email,
      status: smtpResult.status,
      valid: smtpResult.status === 'valid',
      verificationId: verification.id,
    };
  }

  async batchVerify(emails: string[]): Promise<any> {
    this.logger.info('Batch verifying emails', { count: emails.length, service: 'VerificationService' });

    const results = await Promise.all(
      emails.map((email) => this.verifyEmail(email))
    );

    return {
      total: emails.length,
      valid: results.filter((r) => r.valid).length,
      invalid: results.filter((r) => r.status === 'invalid').length,
      risky: results.filter((r) => r.status === 'risky').length,
      results,
    };
  }

  async getStatus(id: string): Promise<VerificationRequest | null> {
    return this.verificationRepository.findOne({ where: { id } });
  }

  async getHistory(companyId: string): Promise<VerificationRequest[]> {
    return this.verificationRepository.find({
      where: { companyId },
      order: { createdAt: 'DESC' },
      take: 100,
    });
  }
}
