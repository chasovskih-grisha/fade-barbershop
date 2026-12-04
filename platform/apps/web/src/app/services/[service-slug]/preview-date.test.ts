import { kyivCalendarDate } from './preview-date';

describe('kyivCalendarDate', () => {
  it('uses the Kyiv calendar day, not a frozen date', () => {
    expect(kyivCalendarDate(new Date('2026-12-03T22:30:00.000Z'))).toBe('2026-12-04');
    expect(kyivCalendarDate(new Date('2026-12-03T10:00:00.000Z'))).toBe('2026-12-03');
  });
});
