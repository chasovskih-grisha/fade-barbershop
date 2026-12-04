// T-5104: 24-годинне вікно запиту відгуку.
import { reviewRequestFireAt } from './review-request-ports';

describe('reviewRequestFireAt (T-5104)', () => {
  it('ставить запит рівно через 24 години після візиту', () => {
    expect(reviewRequestFireAt('2026-10-02T10:00:00.000Z')).toBe('2026-10-03T10:00:00.000Z');
  });
});
