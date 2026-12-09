export const SERVICE_FEE_PERCENT = 2;

export function serviceFeeCents(amountCents) {
  return Math.round((amountCents * SERVICE_FEE_PERCENT) / 100);
}
