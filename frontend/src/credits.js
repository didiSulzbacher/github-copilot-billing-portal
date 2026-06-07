// AI Credits allowance configuration
// -----------------------------------------------------------------
// Copilot Business standard rate: 1,900 credits / user / month.
// Promotional rate for existing customers: 3,000 credits / user / month
// from June 1, 2026 through September 1, 2026 (exclusive end).
// Change PROMO_END to adjust when the promotion closes.
// -----------------------------------------------------------------

const PROMO_START = new Date('2026-06-01T00:00:00Z');
const PROMO_END   = new Date('2026-09-01T00:00:00Z'); // exclusive

const CREDITS_PROMO    = 3000;  // credits per user per month during promo window
const CREDITS_STANDARD = 1900;  // credits per user per month after promo window

/**
 * Returns the monthly credit allowance per seat for the given billing period.
 * Uses UTC month start to avoid timezone edge cases.
 */
export function getCreditsPerUser(year, month) {
  const periodStart = new Date(Date.UTC(year, month - 1, 1));
  return periodStart >= PROMO_START && periodStart < PROMO_END
    ? CREDITS_PROMO
    : CREDITS_STANDARD;
}

export const CREDIT_USD = 0.01; // 1 AI Credit = $0.01

export { CREDITS_PROMO, CREDITS_STANDARD, PROMO_START, PROMO_END };
