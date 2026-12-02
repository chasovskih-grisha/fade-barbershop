// Адаптер ReminderPreferencesStore на ClientNotificationPreference (T-5101).
//
// Нагадування поважає дві речі: повну відмову від нагадувань (reminderOptOut) і
// вимкнений канал (smsEnabled/emailEnabled). Запису немає — дефолти схеми
// (обидва канали увімкнені); БД недоступна — теж дефолт, як у
// PrismaClientPreferences: недоступність бази не має вимикати нагадування.

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../shared/prisma/prisma.service';
import type {
  ReminderPreferences,
  ReminderPreferencesStore,
} from '../application/send-reminder.use-case';

@Injectable()
export class PrismaReminderPreferences implements ReminderPreferencesStore {
  constructor(private readonly prisma: PrismaService) {}

  async get(clientId: string): Promise<ReminderPreferences> {
    try {
      const pref = await this.prisma.clientNotificationPreference.findUnique({
        where: { clientId },
      });
      if (!pref) return { sms: true, email: true };
      if (pref.reminderOptOut) return { sms: false, email: false };
      return { sms: pref.smsEnabled, email: pref.emailEnabled };
    } catch {
      return { sms: true, email: true };
    }
  }
}
