import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('verification_requests')
export class VerificationRequest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  email: string;

  @Column({ name: 'company_id', nullable: true })
  companyId: string;

  @Column({ default: 'pending' })
  status: string;

  @Column({ name: 'verification_type', default: 'email' })
  verificationType: string;

  @Column({ name: 'risk_score', type: 'float', nullable: true })
  riskScore: number;

  @Column({ type: 'jsonb', nullable: true })
  details: any;

  @Column({ name: 'file_path', length: 512, nullable: true })
  filePath: string;

  @Column({ type: 'jsonb', nullable: true })
  result: any;

  @Column({ name: 'error_message', nullable: true })
  errorMessage: string;

  @Column({ name: 'processed_at', nullable: true })
  processedAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
