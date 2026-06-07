import { getCreditsPerUser, CREDITS_PROMO, CREDITS_STANDARD } from '../credits.js';

describe('getCreditsPerUser — promo window (June 1 – Sept 1 2026)', () => {
  test('returns promo rate for June 2026', () => expect(getCreditsPerUser(2026, 6)).toBe(CREDITS_PROMO));
  test('returns promo rate for July 2026',  () => expect(getCreditsPerUser(2026, 7)).toBe(CREDITS_PROMO));
  test('returns promo rate for August 2026',() => expect(getCreditsPerUser(2026, 8)).toBe(CREDITS_PROMO));
});

describe('getCreditsPerUser — standard rate (outside promo window)', () => {
  test('returns standard for May 2026 (before promo)',        () => expect(getCreditsPerUser(2026, 5)).toBe(CREDITS_STANDARD));
  test('returns standard for September 2026 (exclusive end)', () => expect(getCreditsPerUser(2026, 9)).toBe(CREDITS_STANDARD));
  test('returns standard for October 2026',                   () => expect(getCreditsPerUser(2026, 10)).toBe(CREDITS_STANDARD));
  test('returns standard for December 2025',                  () => expect(getCreditsPerUser(2025, 12)).toBe(CREDITS_STANDARD));
  test('returns standard for 2027',                           () => expect(getCreditsPerUser(2027, 1)).toBe(CREDITS_STANDARD));
});

describe('getCreditsPerUser — boundary precision', () => {
  test('June 1 is the inclusive start of the promo',   () => expect(getCreditsPerUser(2026, 6)).toBe(CREDITS_PROMO));
  test('Sept 1 is the exclusive end of the promo',     () => expect(getCreditsPerUser(2026, 9)).toBe(CREDITS_STANDARD));
});
