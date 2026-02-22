import { IsString, IsOptional, IsNumber } from 'class-validator';

export class CreateSubscriptionDto {
    @IsString()
    companyId: string;

    @IsString()
    planId: string;

    @IsString()
    paymentMethodId: string;
}

export class CreatePaymentMethodDto {
    @IsString()
    companyId: string;

    @IsString()
    token: string;
}
