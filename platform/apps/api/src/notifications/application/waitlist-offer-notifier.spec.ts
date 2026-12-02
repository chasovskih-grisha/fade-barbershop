// T-2500c: канал черги тепер залежить від портів (PushSender, DevicePushTokens,
// NotificationJournal), а не від Prisma/Expo-адаптерів. Спека підставляє власні
// реалізації портів — якщо application знову почне вимагати конкретний адаптер,
// цей файл не скомпілюється.

import { SmsWaitlistOfferNotifier } from './waitlist-offer-notifier';
import { WaitlistOfferPushNotifier } from './waitlist-offer-push-notifier';
import { SendWaitlistOfferSms } from './send-sms.use-case';
import type { DevicePushTokens, PushMessage } from './push-ports';
import type { NotificationJournal, NotificationJournalEntry } from './notification-journal-ports';

const slot = { date: '2026-12-01', start: '10:00' };
const expiresAt = new Date('2026-12-01T10:10:00Z');

function harness(tokens: string[]) {
  const sms: Array<{ to: string; text: string }> = [];
  const push: PushMessage[] = [];
  const journal: NotificationJournalEntry[] = [];

  const pushSender = {
    send: async (messages: readonly PushMessage[]) => {
      push.push(...messages);
    },
  };
  const deviceTokens: DevicePushTokens = {
    findTokensByUserId: async () => tokens,
    findOtherDeviceTokens: async () => [],
  };
  const notificationJournal: NotificationJournal = {
    markSent: async (entry) => {
      journal.push(entry);
    },
  };
  const sendSms = new SendWaitlistOfferSms({
    send: async (input) => {
      sms.push(input);
    },
  });

  return { sms, push, journal, pushSender, deviceTokens, notificationJournal, sendSms };
}

describe('push notifier over the ports (T-2500c)', () => {
  it('sends one push per registered device and records the delivery', async () => {
    const ports = harness(['tok-1', 'tok-2']);
    const notifier = new WaitlistOfferPushNotifier(
      ports.pushSender,
      ports.deviceTokens,
      ports.notificationJournal
    );

    await notifier.sendOffer({ entryId: 'w-1', clientId: 'c-1', slot, expiresAt });

    expect(ports.push.map((message) => message.token)).toEqual(['tok-1', 'tok-2']);
    expect(ports.push[0]?.title).toBe('Ваше місце у черзі');
    expect(ports.journal).toEqual([
      expect.objectContaining({
        eventId: 'w-1',
        channel: 'push',
        recipient: '2 пристроїв',
      }),
    ]);
  });

  it('records "none" and pushes nothing when the client has no device', async () => {
    const ports = harness([]);
    const notifier = new WaitlistOfferPushNotifier(
      ports.pushSender,
      ports.deviceTokens,
      ports.notificationJournal
    );

    await notifier.sendExpired({ entryId: 'w-2', clientId: 'c-2' });

    expect(ports.push).toHaveLength(0);
    expect(ports.journal[0]?.channel).toBe('none');
  });
});

describe('sms notifier over the ports (T-2500c)', () => {
  it('sends the SMS and then the push through injected ports', async () => {
    const ports = harness(['tok-1']);
    const notifier = new SmsWaitlistOfferNotifier(
      ports.sendSms,
      { findPhone: async () => '+380671112233' },
      ports.pushSender,
      ports.deviceTokens,
      ports.notificationJournal
    );

    await notifier.sendOffer({ entryId: 'w-3', clientId: 'c-3', slot, expiresAt });

    expect(ports.sms[0]?.to).toBe('+380671112233');
    expect(ports.sms[0]?.text).toContain('є вільний слот');
    expect(ports.push).toHaveLength(1);
    expect(ports.journal[0]?.channel).toBe('push');
  });

  it('still delivers SMS when no push ports are configured', async () => {
    const ports = harness(['tok-1']);
    const notifier = new SmsWaitlistOfferNotifier(ports.sendSms, {
      findPhone: async () => '+380671112233',
    });

    await notifier.sendOffer({ entryId: 'w-4', clientId: 'c-4', slot, expiresAt });

    expect(ports.sms).toHaveLength(1);
    expect(ports.push).toHaveLength(0);
  });
});
