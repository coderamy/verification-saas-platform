import { IsEmail, IsString, IsArray, IsOptional } from 'class-validator';

export class VerifyEmailDto {
    @IsEmail()
    email: string;

    @IsOptional()
    @IsString()
    companyId?: string;
}

export class BatchVerifyDto {
    @IsArray()
    @IsEmail({}, { each: true })
    emails: string[];

    @IsOptional()
    @IsString()
    companyId?: string;
}
