import { openStatusAt } from '../open-status';

const hours = [
  { dayOfWeek: 0, open: '10:00', close: '20:00', closed: false },
  { dayOfWeek: 3, open: '10:00', close: '20:00', closed: false },
];
const at = (iso: string) => new Date(iso);

describe('openStatusAt (studio timezone, exceptions)', () => {
  it('uses the studio zone, not the device zone, for today and open-now', () => {
    // Thursday 10:30 in Kyiv is 08:30 UTC; a UTC device would read 08:30 as before opening.
    expect(
      openStatusAt({ hours, now: at('2026-12-03T08:30:00Z'), timeZone: 'Europe/Kyiv' })
    ).toEqual({
      open: true,
      today: '10:00–20:00',
    });
  });

  it('closes on a dated exception and does not show a weekly interval', () => {
    const exceptions = [{ date: '2026-12-03', closed: true }];
    expect(
      openStatusAt({ hours, exceptions, now: at('2026-12-03T12:00:00Z'), timeZone: 'Europe/Kyiv' })
    ).toEqual({
      open: false,
      today: null,
    });
  });

  it('uses an exception interval when one is configured', () => {
    const exceptions = [{ date: '2026-12-03', from: '12:00', to: '16:00' }];
    expect(
      openStatusAt({ hours, exceptions, now: at('2026-12-03T13:00:00Z'), timeZone: 'Europe/Kyiv' })
    ).toEqual({
      open: true,
      today: '12:00–16:00',
    });
  });

  it('returns null for a record without hours instead of inventing a schedule', () => {
    expect(openStatusAt({ hours: [], now: at('2026-12-03T12:00:00Z') })).toBeNull();
  });
});
