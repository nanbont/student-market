export const SERVICE_FEE_PERCENT = 2;
export const CURRENCY = 'EUR';

export function serviceFeeCents(amountCents) {
  return Math.round((amountCents * SERVICE_FEE_PERCENT) / 100);
}

export function parseEuros(text) {
  const normalized = String(text ?? '')
    .trim()
    .replace(/\s|€/g, '')
    .replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
  return Math.round(Number(normalized) * 100);
}

export function centsToInput(cents) {
  if (cents === undefined || cents === null) return '';
  return (cents / 100).toFixed(cents % 100 === 0 ? 0 : 2);
}

export function formatMoney(cents, language) {
  return new Intl.NumberFormat(language, {
    style: 'currency',
    currency: CURRENCY,
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}
