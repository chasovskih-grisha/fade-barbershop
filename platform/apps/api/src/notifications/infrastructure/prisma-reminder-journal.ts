// Адаптер ReminderJournal на NotificationRecord (T-5101).
//
// Журнал нагадувань — той самий журнал доставок, що й у решти каналів (адмінка
// читає одну таблицю). У схеми eventId унікальний, а в нагадування події немає:
// ключ складається з візиту, каналу й моменту спроб, тож повторний прогін у ту
// саму хвилину не створює другого рядка, а нова спроба пізніше — створює.

import { Injectable } from '@nestjs/common';
import { uuidv7 } from '@fade/domain-shared';
import { PrismaService } from '../../shared/prisma/prisma.service';
import type { ReminderDelivery, ReminderJournal } from '../application/send-reminder.use-case';

const REMINDER_RECORD_TYPE = 'notification.reminder';

@Injectable()
export class PrismaReminderJournal implements ReminderJournal {
  constructor(private readonly prisma: PrismaService) {}

  async record(delivery: ReminderDelivery): Promise<void> {
    const eventId = `reminder:${delivery.appointmentId}:${delivery.channel}:${delivery.at}`;
    const detail = `спроб: ${delivery.attempts}${delivery.detail ? `; ${delivery.detail}` : ''}`;
    await this.prisma.notificationRecord.upsert({
      where: { eventId },
      create: {
        id: uuidv7(),
        eventId,
        type: REMINDER_RECORD_TYPE,
        channel: delivery.channel,
        // Порожньо — свідомий пропуск (opt-out або немає контакту).
        recipient: delivery.recipient,
        subject: 'Нагадування про візит',
        status: delivery.status,
        detail,
      },
      update: { status: delivery.status, detail },
    });
  }
}
