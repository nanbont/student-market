import { describe, it, expect } from 'vitest';
import { serviceFeeCents } from '../src/utils/money.js';

describe('serviceFeeCents', () => {
  it('takes 2% and rounds to the nearest cent', () => {
    expect(serviceFeeCents(22000)).toBe(440);
    expect(serviceFeeCents(33000)).toBe(660);
    expect(serviceFeeCents(1200)).toBe(24);
    expect(serviceFeeCents(25)).toBe(1);
    expect(serviceFeeCents(24)).toBe(0);
    expect(serviceFeeCents(0)).toBe(0);
  });
});
