import { BillingCycle, DomainDTO } from './types';

export interface ServiceCycleDefaults {
  startDate: string;
  renewalDate: string;
  billingCycle: BillingCycle;
}

export function getServiceCycleFromDomain(
  domain: Pick<DomainDTO, 'registeredOn' | 'expiryDate' | 'renewalYears'>
): ServiceCycleDefaults {
  return {
    startDate: domain.registeredOn ? domain.registeredOn.slice(0, 10) : '',
    renewalDate: domain.expiryDate ? domain.expiryDate.slice(0, 10) : '',
    billingCycle: Number(domain.renewalYears || 1) > 1 ? 'MULTI_YEAR' : 'YEARLY',
  };
}
