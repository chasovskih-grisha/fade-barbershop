import {
  deliveryOrder,
  inQuietHours,
  planDelivery,
  quietHoursEnd,
  type ChannelPreference,
} from './delivery-channel';

const preference = (over: Partial<ChannelPreference> = {}): ChannelPreference => ({
  preferred: 'sms',
  linked: {},
  consent: { sms: true, viber: false, telegram: false },
  ...over,
});

describe('deliveryOrder — T-4431', () => {
  it('uses SMS alone when no messenger is linked or consented', () => {
    expect(deliveryOrder(preference())).toEqual(['sms']);
  });

  it('puts the client preference first and keeps the fallback chain behind it', () => {
    const order = deliveryOrder(
      preference({
        preferred: 'telegram',
        linked: { viber: true, telegram: true },
        consent: { sms: true, viber: true, telegram: true },
      })
    );
    expect(order).toEqual(['telegram', 'sms', 'viber']);
  });

  it('drops a channel the client never consented to, even when linked', () => {
    const order = deliveryOrder(
      preference({
        linked: { viber: true, telegram: true },
        consent: { sms: true, viber: false, telegram: true },
      })
    );
    expect(order).toEqual(['sms', 'telegram']);
  });

  it('keeps an unlinked messenger out of the chain', () => {
    const order = deliveryOrder(
      preference({
        preferred: 'viber',
        linked: { viber: false, telegram: true },
        consent: { sms: true, viber: true, telegram: true },
      })
    );
    expect(order).toEqual(['sms', 'telegram']);
  });
});

describe('planDelivery — T-4431', () => {
  const noon = new Date('2026-11-30T12:00:00');

  it('sends in the computed order outside quiet hours', () => {
    const plan = planDelivery({ preference: preference(), now: noon });
    expect(plan).toEqual({ kind: 'send', order: ['sms'] });
  });

  it('defers a non-urgent message until quiet hours end', () => {
    const plan = planDelivery({
      preference: preference(),
      now: new Date('2026-11-30T22:30:00'),
      quietHours: { from: 22, to: 8 },
    });
    expect(plan.kind).toBe('defer');
    if (plan.kind !== 'defer') throw new Error('expected defer');
    expect(plan.until.getTime()).toBe(new Date('2026-12-01T22:00:00').getTime());
  });

  it('sends an urgent message in quiet hours', () => {
    const plan = planDelivery({
      preference: preference(),
      now: new Date('2026-11-30T23:10:00'),
      quietHours: { from: 22, to: 8 },
      urgent: true,
    });
    expect(plan.kind).toBe('send');
  });

  it('reports why nothing can be sent', () => {
    expect(
      planDelivery({ preference: preference({ consent: {} }), now: noon })
    ).toEqual({ kind: 'none', reason: 'no-consent' });
    expect(
      planDelivery({
        preference: preference({ consent: { sms: false, viber: true }, linked: {} }),
        now: noon,
      })
    ).toEqual({ kind: 'none', reason: 'no-linked-channel' });
  });
});

describe('quiet hours window', () => {
  it('treats a window that crosses midnight as one interval', () => {
    const quiet = { from: 22, to: 8 };
    expect(inQuietHours(new Date('2026-11-30T23:00:00'), quiet)).toBe(true);
    expect(inQuietHours(new Date('2026-11-30T07:59:00'), quiet)).toBe(true);
    expect(inQuietHours(new Date('2026-11-30T08:00:00'), quiet)).toBe(false);
    expect(inQuietHours(new Date('2026-11-30T12:00:00'), quiet)).toBe(false);
  });

  it('ends a same-day window at its from hour tomorrow', () => {
    const until = quietHoursEnd(new Date('2026-11-30T13:00:00'), { from: 13, to: 14 });
    expect(until.getTime()).toBe(new Date('2026-12-01T13:00:00').getTime());
  });
});
