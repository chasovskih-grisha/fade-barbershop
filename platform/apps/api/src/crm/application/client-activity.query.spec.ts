import { GetClientActivityHandler, type ClientActivityReader } from './client-activity.query';
import type { ClientProfileRepository } from '../domain/client-profile.repository';
import type { ActivityFact } from '../domain/client-activity';
import { ClientProfileNotFoundError } from './crm-errors';

const T0 = new Date('2026-11-01T10:00:00.000Z');

function profiles(found: boolean): ClientProfileRepository {
  return {
    findById: async () => (found ? ({ id: 'p-1', userId: 'u-1' } as never) : null),
    findByUserId: async () => null,
    findByPhone: async () => null,
    save: async () => undefined,
    list: async () => [],
  } as unknown as ClientProfileRepository;
}

describe('GetClientActivityHandler', () => {
  it('asks the reader for both client keys and returns the block', async () => {
    const calls: string[][] = [];
    const facts: ActivityFact[] = [{ kind: 'visit', at: T0 }];
    const reader: ClientActivityReader = {
      load: async (ids) => {
        calls.push(ids);
        return facts;
      },
    };
    const handler = new GetClientActivityHandler(profiles(true), reader);

    const activity = await handler.handle({ clientId: 'p-1' });

    expect(calls).toEqual([['p-1', 'u-1']]);
    expect(activity.lastVisit?.at).toEqual(T0);
  });

  it('rejects an unknown client before reading any facts', async () => {
    const reader: ClientActivityReader = {
      load: async () => {
        throw new Error('must not be called');
      },
    };
    const handler = new GetClientActivityHandler(profiles(false), reader);

    await expect(handler.handle({ clientId: 'missing' })).rejects.toBeInstanceOf(
      ClientProfileNotFoundError
    );
  });
});
