import { STEP_FOR_FIELD } from '../../lib/listingOptions.js';

export const stepPath = (listingId, step) => `/sell/${listingId}/${step}`;

export function firstOpenStep(listing) {
  const step = STEP_FOR_FIELD[listing.missing?.[0]];
  if (step) return step;
  return listing.type === 'giveaway' ? 'photos' : 'details';
}

export const toDateInput = (value) => (value ? value.slice(0, 10) : '');
