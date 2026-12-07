import { BillingCycle, DomainDTO } from './types';
import { getIstDateParts } from './dates';

export interface ServiceCycleDefaults {
  startDate: string;
  renewalDate: string;
  billingCycle: BillingCycle;
}

function toIstYmd(dateInput?: string | null): string {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) {
    return /^\d{4}-\d{2}-\d{2}/.test(dateInput) ? dateInput.slice(0, 10) : '';
  }
  const { year, month, day } = getIstDateParts(d, 'Asia/Kolkata');
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function getServiceCycleFromDomain(
  domain: Pick<DomainDTO, 'registeredOn' | 'expiryDate' | 'renewalYears'>
): ServiceCycleDefaults {
  return {
    startDate: toIstYmd(domain.registeredOn),
    renewalDate: toIstYmd(domain.expiryDate),
    billingCycle: Number(domain.renewalYears || 1) > 1 ? 'MULTI_YEAR' : 'YEARLY',
  };
}
