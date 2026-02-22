import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface ICompany {
  id: string;
  name: string;
  plan: string;
  credits: number;
  status: 'active' | 'inactive' | 'suspended';
}

export const Company = createParamDecorator((data: keyof ICompany | undefined, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest();
  const company = request.company;

  if (!company) {
    return null;
  }

  return data ? company?.[data] : company;
});

export const CompanyId = createParamDecorator((data: unknown, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest();
  return request.company?.id;
});

export const GetCompany = Company;
