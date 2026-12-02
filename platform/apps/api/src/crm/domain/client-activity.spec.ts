import { buildClientActivity, type ActivityFact } from './client-activity';

const at = (day: number) => new Date(`2026-11-${String(day).padStart(2, '0')}T10:00:00.000Z`);

describe('buildClientActivity', () => {
  it('reports an empty block when the client has no facts', () => {
    const activity = buildClientActivity([]);

    expect(activity).toEqual({
      lastVisit: null,
      lastBooking: null,
      lastCancellation: null,
      lastMessage: null,
      lastNoShow: null,
      source: null,
      lastStatusReason: null,
    });
  });

  it('keeps the latest fact of each kind', () => {
    const facts: ActivityFact[] = [
      { kind: 'visit', at: at(1) },
      { kind: 'visit', at: at(5) },
      { kind: 'message', at: at(3) },
      { kind: 'no_show', at: at(2) },
    ];

    const activity = buildClientActivity(facts);

    expect(activity.lastVisit?.at).toEqual(at(5));
    expect(activity.lastMessage?.at).toEqual(at(3));
    expect(activity.lastNoShow?.at).toEqual(at(2));
    expect(activity.lastBooking).toBeNull();
  });

  it('takes the source of the most recent booking fact', () => {
    const facts: ActivityFact[] = [
      { kind: 'booking', at: at(1), source: 'web' },
      { kind: 'cancellation', at: at(4), source: 'mobile' },
    ];

    const activity = buildClientActivity(facts);

    expect(activity.source).toBe('mobile');
  });

  it('surfaces the reason of the latest status change', () => {
    const facts: ActivityFact[] = [
      { kind: 'cancellation', at: at(4), reason: 'cancelled — barber busy' },
      { kind: 'no_show', at: at(2), reason: 'client did not arrive' },
    ];

    const activity = buildClientActivity(facts);

    expect(activity.lastStatusReason).toBe('cancelled — barber busy');
    expect(activity.lastCancellation?.reason).toBe('cancelled — barber busy');
  });

  it('ignores empty source and reason values', () => {
    const facts: ActivityFact[] = [{ kind: 'booking', at: at(1), source: null, reason: null }];

    const activity = buildClientActivity(facts);

    expect(activity.source).toBeNull();
    expect(activity.lastStatusReason).toBeNull();
  });
});
