// T-5101: адаптер порту ReminderJournal. eventId у схемі унікальний, а в
// нагадування події немає — ключ складається з візиту, каналу й моменту, тож
// повторний запис тієї самої спроби не дублює рядок, а нова спроба пізніше
// створює новий.

import { PrismaReminderJournal } from './prisma-reminder-journal';
import type { ReminderDelivery } from '../application/send-reminder.use-case';

const delivery = (overrides: Partial<ReminderDelivery> = {}): ReminderDelivery => ({
  appointmentId: 'apt-1',
  channel: 'sms',
  recipient: '+380671112233',
  status: 'sent',
  attempts: 1,
  at: '2026-12-01T09:00:00.000Z',
  ...overrides,
});

const prismaWith = () => {
  const upsert = jest.fn().mockResolvedValue({});
  return { prisma: { notificationRecord: { upsert } }, upsert };
};

describe('PrismaReminderJournal (T-5101)', () => {
  it('пише рядок журналу з каналом, статусом і кількістю спроб', async () => {
    const { prisma, upsert } = prismaWith();
    await new PrismaReminderJournal(prisma as never).record(
      delivery({ status: 'failed', attempts: 2, detail: 'Twilio HTTP 500' })
    );

    const args = upsert.mock.calls[0]?.[0] as {
      where: { eventId: string };
      create: { channel: string; status: string; detail: string; recipient: string; type: string };
      update: { status: string };
    };
    expect(args.where.eventId).toBe('reminder:apt-1:sms:2026-12-01T09:00:00.000Z');
    expect(args.create.channel).toBe('sms');
    expect(args.create.recipient).toBe('+380671112233');
    expect(args.create.type).toBe('notification.reminder');
    expect(args.create.status).toBe('failed');
    expect(args.create.detail).toContain('спроб: 2');
    expect(args.create.detail).toContain('Twilio HTTP 500');
    expect(args.update.status).toBe('failed');
  });

  it('канал і момент входять у ключ: email-спроба не перезаписує sms', async () => {
    const { prisma, upsert } = prismaWith();
    const journal = new PrismaReminderJournal(prisma as never);
    await journal.record(delivery());
    await journal.record(delivery({ channel: 'email' }));

    const keys = upsert.mock.calls.map(
      (call) => (call[0] as { where: { eventId: string } }).where.eventId
    );
    expect(keys).toEqual([
      'reminder:apt-1:sms:2026-12-01T09:00:00.000Z',
      'reminder:apt-1:email:2026-12-01T09:00:00.000Z',
    ]);
  });
});
