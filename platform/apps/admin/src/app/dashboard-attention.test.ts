import { needsAttention } from './dashboard-attention';
import type { CalendarVisitDto } from './types';

const visit = (over: Partial<CalendarVisitDto> = {}): CalendarVisitDto => ({
  id: 'v-1',
  start: '2026-12-03T12:00:00.000Z',
  end: '2026-12-03T12:30:00.000Z',
  status: 'booked',
  barberId: 'b-1',
  locationId: 'l-1',
  agreedPrice: 500,
  ...over,
});

const now = new Date('2026-12-03T10:00:00.000Z');

describe('needsAttention', () => {
  it('майбутній booked — без підтвердження', () => {
    const items = needsAttention([visit()], now);
    expect(items).toHaveLength(1);
    expect(items[0]?.kind).toBe('unconfirmed');
  });

  it('confirmed у майбутньому не турбує', () => {
    expect(needsAttention([visit({ status: 'confirmed' })], now)).toHaveLength(0);
  });

  it('час минув, статус активний — прострочений', () => {
    const items = needsAttention([visit({ start: '2026-12-03T08:00:00.000Z' })], now);
    expect(items[0]?.kind).toBe('overdue');
  });

  it('завершені й скасовані візити не потрапляють', () => {
    const items = needsAttention(
      [
        visit({ status: 'completed' }),
        visit({ id: 'v-2', status: 'cancelled' }),
        visit({ id: 'v-3', status: 'no_show' }),
      ],
      now
    );
    expect(items).toEqual([]);
  });

  it('спершу прострочені, потім непідтверджені; довжина обмежена', () => {
    const items = needsAttention(
      [
        visit({ id: 'late-1', start: '2026-12-03T06:00:00.000Z' }),
        visit({ id: 'soon', start: '2026-12-03T13:00:00.000Z' }),
        visit({ id: 'late-2', start: '2026-12-03T07:00:00.000Z' }),
        visit({ id: 'later', start: '2026-12-03T15:00:00.000Z' }),
      ],
      now,
      3
    );
    expect(items.map((item) => item.id)).toEqual(['late-1', 'late-2', 'soon']);
  });

  it('битий start не валить дашборд', () => {
    expect(needsAttention([visit({ start: 'not-a-date' })], now)).toEqual([]);
  });
});
