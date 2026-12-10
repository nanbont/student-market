const FILTER_KEYS = ['q', 'type', 'category', 'maxPriceCents', 'maxDistanceKm', 'sort'];
const NUMBER_KEYS = ['maxPriceCents', 'maxDistanceKm'];

export function filtersFromParams(searchParams) {
  const filters = {};
  for (const key of FILTER_KEYS) {
    const value = searchParams.get(key);
    if (value === null || value === '') continue;
    filters[key] = NUMBER_KEYS.includes(key) ? Number(value) : value;
  }
  return filters;
}

export function paramsFromFilters(filters) {
  const params = new URLSearchParams();
  for (const key of FILTER_KEYS) {
    const value = filters[key];
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
  }
  return params;
}

export const hasNarrowingFilters = ({ type, category, maxPriceCents, maxDistanceKm }) =>
  Boolean(type || category || maxPriceCents !== undefined || maxDistanceKm);

export function formatDistance(meters, language) {
  const km = meters / 1000;
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: km < 10 ? 1 : 0 });
  return `${number.format(km)} km`;
}
