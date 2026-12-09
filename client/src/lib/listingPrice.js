import { formatMoney } from './money.js';

export function listingPrice(listing, t, language) {
  const money = (cents) => formatMoney(cents ?? 0, language);
  switch (listing.type) {
    case 'sell':
      return money(listing.priceCents);
    case 'rent':
      return t('listing.perDay', { price: money(listing.pricePerDayCents) });
    case 'sublet':
      return t('listing.perMonth', { price: money(listing.rentPerMonthCents) });
    default:
      return t('listing.free');
  }
}
