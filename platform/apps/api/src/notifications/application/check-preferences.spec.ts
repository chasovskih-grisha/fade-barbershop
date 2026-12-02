// T-5205: політика переваг клієнта. Тихі години й тижневий ліміт відкладають
// маркетингові повідомлення; транзакційні нагадування проходять завжди.

import { CheckPreferences, type CheckPreferencesDeps } from './check-preferences.use-case';
import type { ClientPreferencePolicy } from '../domain/preference-policy';

const BASE: ClientPreferencePolicy = {
  channels: ['sms', 'email'],
  topics: ['reminder', 'promotion'],
  quietHours: { startMinute: 22 * 60, endMinute: 8 * 60 },
  weeklyCap: 2,
  optedOut: false,
};

function setup(policy: Partial<ClientPreferencePolicy> = {}, sentThisWeek = 0) {
  const deps: CheckPreferencesDeps = {
    policies: { get: async () => ({ ...BASE, ...policy }) },
    counter: { count: async () => sentThisWeek },
  };
  return new CheckPreferences(deps);
}

const at = (iso: string) => new Date(iso);

describe('CheckPreferences', () => {
  it('відкладає промо на кінець тихих годин', async () => {
    const decision = await setup().execute({
      clientId: 'c1',
      topic: 'promotion',
      channel: 'sms',
      at: at('2026-12-02T23:30:00Z'),
    });
    expect(decision).toEqual({
      kind: 'defer',
      reason: 'quiet_hours',
      until: at('2026-12-03T08:00:00Z'),
    });
  });

  it('тижневий ліміт відкладає промо до понеділка', async () => {
    const decision = await setup({ quietHours: null }, 2).execute({
      clientId: 'c1',
      topic: 'promotion',
      channel: 'sms',
      at: at('2026-12-02T12:00:00Z'),
    });
    expect(decision).toEqual({
      kind: 'defer',
      reason: 'weekly_cap',
      until: at('2026-12-07T00:00:00Z'),
    });
  });

  it('нагадування обходить тихі години й ліміт', async () => {
    const decision = await setup({}, 99).execute({
      clientId: 'c1',
      topic: 'reminder',
      channel: 'sms',
      at: at('2026-12-02T23:30:00Z'),
    });
    expect(decision).toEqual({ kind: 'send' });
  });

  it('відписка блокує і нагадування, і промо', async () => {
    const service = setup({ optedOut: true });
    await expect(
      service.execute({
        clientId: 'c1',
        topic: 'reminder',
        channel: 'sms',
        at: at('2026-12-02T12:00:00Z'),
      })
    ).resolves.toEqual({ kind: 'block', reason: 'opted_out' });
    await expect(
      service.execute({
        clientId: 'c1',
        topic: 'promotion',
        channel: 'email',
        at: at('2026-12-02T12:00:00Z'),
      })
    ).resolves.toEqual({ kind: 'block', reason: 'opted_out' });
  });
});
