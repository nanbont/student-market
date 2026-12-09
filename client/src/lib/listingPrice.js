import { formatMoney } from './money.js';

const PRICE_FIELD = { sell: 'priceCents', rent: 'pricePerDayCents', sublet: 'rentPerMonthCents' };

export function listingPrice(listing, t, language) {
  if (listing.type === 'giveaway') return t('listing.free');

  const cents = listing[PRICE_FIELD[listing.type]];
  if (!cents) return t('listing.noPrice');

  const price = formatMoney(cents, language);
  if (listing.type === 'rent') return t('listing.perDay', { price });
  if (listing.type === 'sublet') return t('listing.perMonth', { price });
  return price;
}
