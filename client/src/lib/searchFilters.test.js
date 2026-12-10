import { describe, it, expect } from 'vitest';
import {
  filtersFromParams,
  formatDistance,
  hasNarrowingFilters,
  paramsFromFilters,
} from './searchFilters.js';

describe('search filters', () => {
  it('reads filters from the URL and turns numbers into numbers', () => {
    const params = new URLSearchParams('q=laptop&maxPriceCents=30000&maxDistanceKm=1&page=2&x=1');

    expect(filtersFromParams(params)).toEqual({
      q: 'laptop',
      maxPriceCents: 30000,
      maxDistanceKm: 1,
    });
  });

  it('writes only filters that are set', () => {
    expect(paramsFromFilters({ q: 'lamp', type: undefined, maxPriceCents: 0 }).toString()).toBe(
      'q=lamp&maxPriceCents=0',
    );
  });

  it('knows when filters narrow the search', () => {
    expect(hasNarrowingFilters({ q: 'lamp' })).toBe(false);
    expect(hasNarrowingFilters({ q: 'lamp', maxPriceCents: 2000 })).toBe(true);
  });

  it('formats distances in kilometres', () => {
    expect(formatDistance(1100, 'en')).toBe('1.1 km');
    expect(formatDistance(450, 'en')).toBe('0.5 km');
    expect(formatDistance(12_400, 'en')).toBe('12 km');
  });
});
