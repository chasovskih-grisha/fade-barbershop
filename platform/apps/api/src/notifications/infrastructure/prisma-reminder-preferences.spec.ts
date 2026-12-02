// T-5101: адаптер порту ReminderPreferencesStore. Нагадування поважає повну
// відмову (reminderOptOut) і вимкнені канали; відсутній запис і недоступна БД —
// дефолти схеми, бо недоступність бази не має вимикати нагадування.

import { PrismaReminderPreferences } from './prisma-reminder-preferences';

const prismaWith = (row: unknown, fail?: Error) => ({
  clientNotificationPreference: {
    findUnique: fail
      ? jest.fn().mockRejectedValue(fail)
      : jest.fn().mockResolvedValue(row),
  },
});

describe('PrismaReminderPreferences (T-5101)', () => {
  it('запису немає → обидва канали увімкнені (дефолти схеми)', async () => {
    const prefs = new PrismaReminderPreferences(prismaWith(null) as never);
    await expect(prefs.get('client-1')).resolves.toEqual({ sms: true, email: true });
  });

  it('reminderOptOut вимикає нагадування цілком, навіть із увімкненими каналами', async () => {
    const prefs = new PrismaReminderPreferences(
      prismaWith({ smsEnabled: true, emailEnabled: true, reminderOptOut: true }) as never
    );
    await expect(prefs.get('client-1')).resolves.toEqual({ sms: false, email: false });
  });

  it('вимкнений канал лишається вимкненим', async () => {
    const prefs = new PrismaReminderPreferences(
      prismaWith({ smsEnabled: false, emailEnabled: true, reminderOptOut: false }) as never
    );
    await expect(prefs.get('client-1')).resolves.toEqual({ sms: false, email: true });
  });

  it('БД недоступна → дефолт, а не помилка', async () => {
    const prefs = new PrismaReminderPreferences(
      prismaWith(null, new Error('db down')) as never
    );
    await expect(prefs.get('client-1')).resolves.toEqual({ sms: true, email: true });
  });
});
