import { describe, expect, it } from 'vitest';
import { getServiceCycleFromDomain } from '../shared/serviceCycle';

describe('getServiceCycleFromDomain', () => {
  it('pulls registeredOn, expiryDate, and YEARLY cycle for 1-year domains', () => {
    const cycle = getServiceCycleFromDomain({
      registeredOn: '2025-11-26T00:00:00.000Z',
      expiryDate: '2026-11-26T00:00:00.000Z',
      renewalYears: 1,
    });

    expect(cycle).toEqual({
      startDate: '2025-11-26',
      renewalDate: '2026-11-26',
      billingCycle: 'YEARLY',
    });
  });

  it('uses MULTI_YEAR cycle and empty startDate when registeredOn is missing', () => {
    const cycle = getServiceCycleFromDomain({
      registeredOn: null,
      expiryDate: '2028-03-15T12:30:00.000Z',
      renewalYears: 3,
    });

    expect(cycle).toEqual({
      startDate: '',
      renewalDate: '2028-03-15',
      billingCycle: 'MULTI_YEAR',
    });
  });

  it('converts UTC timestamps around midnight into accurate IST YYYY-MM-DD dates', () => {
    const cycle = getServiceCycleFromDomain({
      registeredOn: '2025-11-25T18:30:00.000Z', // 26/11/2025 00:00 IST
      expiryDate: '2026-11-25T18:30:00.000Z',   // 26/11/2026 00:00 IST
      renewalYears: 1,
    });

    expect(cycle).toEqual({
      startDate: '2025-11-26',
      renewalDate: '2026-11-26',
      billingCycle: 'YEARLY',
    });
  });
});
