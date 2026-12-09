import { describe, it, expect } from 'vitest';
import i18n from '../i18n/index.js';
import { listingPrice } from './listingPrice.js';

const price = (listing) => listingPrice(listing, i18n.t, 'en');

describe('listingPrice', () => {
  it('shows the price for each listing type', () => {
    expect(price({ type: 'sell', priceCents: 22000 })).toBe('€220');
    expect(price({ type: 'rent', pricePerDayCents: 1000 })).toBe('€10 / day');
    expect(price({ type: 'sublet', rentPerMonthCents: 33000 })).toBe('€330 / month');
    expect(price({ type: 'giveaway' })).toBe('Free');
  });

  it('says when a draft has no price yet', () => {
    expect(price({ type: 'rent' })).toBe('No price yet');
  });
});
