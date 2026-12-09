export const LISTING_TYPES = ['sell', 'rent', 'sublet', 'giveaway'];
export const CATEGORIES = [
  'books',
  'electronics',
  'furniture',
  'kitchen',
  'clothing',
  'sports',
  'bikes',
  'room',
  'other',
];
export const CONDITIONS = ['new', 'like_new', 'good', 'used'];
export const ROOM_FEATURES = ['furnished', 'wifi', 'nearBus'];
export const MAX_PHOTOS = 8;

export const STEP_FOR_FIELD = {
  priceCents: 'details',
  pricePerDayCents: 'details',
  rentPerMonthCents: 'details',
  availableFrom: 'details',
  availableTo: 'details',
  photos: 'photos',
  title: 'photos',
  category: 'photos',
  condition: 'photos',
  pickupSpotId: 'pickup',
};
