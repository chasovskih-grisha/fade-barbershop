import { openNow, todayHours } from './location-open-state';

const monday = new Date('2026-10-05T09:30:00+03:00');
const hours = [{ dayOfWeek: 0, open: '09:00', close: '17:00', closed: false }];

describe('mobile studio open state', () => {
  it('uses the studio timezone for today and open-now', () => {
    expect(todayHours(hours, monday)).toBe('09:00–17:00');
    expect(openNow(hours, monday)).toBe(true);
  });

  it('reports a closed day and an unparseable schedule as unknown', () => {
    expect(todayHours([{ dayOfWeek: 0, open: null, close: null, closed: true }], monday)).toBe('Вихідний');
    expect(openNow([{ dayOfWeek: 0, open: null, close: null, closed: true }], monday)).toBeNull();
  });
});
