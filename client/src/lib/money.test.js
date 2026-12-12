import { describe, it, expect } from 'vitest';
import { centsToInput, formatMoney, parseEuros, serviceFeeCents } from './money.js';

describe('money', () => {
  it('calculates the 2% fee like the server', () => {
    expect(serviceFeeCents(22000)).toBe(440);
    expect(serviceFeeCents(33000)).toBe(660);
    expect(serviceFeeCents(1200)).toBe(24);
  });

  it('parses euro amounts typed by people', () => {
    expect(parseEuros('12')).toBe(1200);
    expect(parseEuros('12.5')).toBe(1250);
    expect(parseEuros('12,50')).toBe(1250);
    expect(parseEuros('€ 220')).toBe(22000);
    expect(parseEuros('0.1')).toBe(10);
    expect(parseEuros('12.345')).toBeNull();
    expect(parseEuros('1.234,50')).toBe(123450);
    expect(parseEuros('abc')).toBeNull();
    expect(parseEuros('')).toBeNull();
  });

  it('turns cents back into an input value', () => {
    expect(centsToInput(1200)).toBe('12');
    expect(centsToInput(1250)).toBe('12.50');
    expect(centsToInput(undefined)).toBe('');
  });

  it('formats money in the user language', () => {
    expect(formatMoney(22440, 'en')).toBe('€224.40');
    expect(formatMoney(1200, 'en')).toBe('€12');
  });
});
