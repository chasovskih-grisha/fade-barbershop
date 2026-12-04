// Провайдери нагадування про візит (T-080): налаштування, планувальник
// відкладеної події та споживач reminder.due. Винесено з notifications.providers
// за LOC-гейтом; маршрут події — infrastructure/outbox-routing.ts.
import { PrismaNotificationJournal } from './infrastructure/notification-journal';
import { PrismaClientContacts } from './infrastructure/client-contacts';
import { PrismaLocationContacts } from './infrastructure/location-contacts';
import { PrismaAppointmentReminderSettings } from './infrastructure/prisma-appointment-reminder-settings';
import { PrismaReminderSchedule } from './infrastructure/prisma-reminder-schedule';
import { PrismaReminderPreferences } from './infrastructure/prisma-reminder-preferences';
import { PrismaReminderJournal } from './infrastructure/prisma-reminder-journal';
import {
  ScheduleAppointmentReminder,
  type ScheduleReminderDeps,
} from './application/schedule-appointment-reminder';
import {
  SendAppointmentReminder,
  type SendAppointmentReminderDeps,
} from './application/send-appointment-reminder';
import {
  SendVisitReminder,
  type SendVisitReminderDeps,
} from './application/send-visit-reminder';
import { SMS_SENDER } from './notifications.tokens';
import { EMAIL_SENDER } from '../shared/email/email.tokens';
import { SendReminder, type SendReminderDeps } from './application/send-reminder.use-case';

/** Планує відкладену подію «notification.reminder.due» за подією візиту. */
export const ScheduleReminderProvider = {
  provide: ScheduleAppointmentReminder,
  useFactory: (...deps: unknown[]) => {
    const [journal, schedule, settings] = deps as [
      ScheduleReminderDeps['journal'],
      ScheduleReminderDeps['schedule'],
      ScheduleReminderDeps['settings'],
    ];
    return new ScheduleAppointmentReminder({ journal, schedule, settings });
  },
  inject: [PrismaNotificationJournal, PrismaReminderSchedule, PrismaAppointmentReminderSettings],
};

/** Надсилає SMS, коли релей побачив відкладену подію у доступний час. */
export const SendReminderProvider = {
  provide: SendAppointmentReminder,
  useFactory: (...deps: unknown[]) => {
    const [sms, journal, clients, locations, settings] = deps as [
      SendAppointmentReminderDeps['sms'],
      SendAppointmentReminderDeps['journal'],
      SendAppointmentReminderDeps['clients'],
      SendAppointmentReminderDeps['locations'],
      SendAppointmentReminderDeps['settings'],
    ];
    return new SendAppointmentReminder({ sms, journal, clients, locations, settings });
  },
  inject: [
    SMS_SENDER,
    PrismaNotificationJournal,
    PrismaClientContacts,
    PrismaLocationContacts,
    PrismaAppointmentReminderSettings,
  ],
};

/**
 * Автоматичне нагадування про візит (T-5101). Транспорти — ті самі токени, що й
 * у решти каналів: SMS_SENDER (mailpit/twilio за SMS_PROVIDER) і EMAIL_SENDER
 * (console/mailpit/smtp/sendgrid за EMAIL_PROVIDER). Своїх клієнтів провайдерів
 * use case не знає — тільки порти.
 */
export const SendVisitReminderProvider = {
  provide: SendReminder,
  useFactory: (...deps: unknown[]) => {
    const [sms, email, preferences, journal] = deps as [
      SendReminderDeps['sms'],
      SendReminderDeps['email'],
      SendReminderDeps['preferences'],
      SendReminderDeps['journal'],
    ];
    return new SendReminder({ sms, email, preferences, journal });
  },
  inject: [SMS_SENDER, EMAIL_SENDER, PrismaReminderPreferences, PrismaReminderJournal],
};

export const SendVisitReminderConsumerProvider = {
  provide: SendVisitReminder,
  useFactory: (...deps: unknown[]) => {
    const [sms, email, journal, clients, locations, settings, preferences, reminderJournal] = deps as [
      SendVisitReminderDeps['sms'],
      SendVisitReminderDeps['email'],
      SendVisitReminderDeps['journal'],
      SendVisitReminderDeps['clients'],
      SendVisitReminderDeps['locations'],
      SendVisitReminderDeps['settings'],
      SendVisitReminderDeps['preferences'],
      SendVisitReminderDeps['reminderJournal'],
    ];
    return new SendVisitReminder({
      sms,
      email,
      journal,
      clients,
      locations,
      settings,
      preferences,
      reminderJournal,
    });
  },
  inject: [
    SMS_SENDER,
    EMAIL_SENDER,
    PrismaNotificationJournal,
    PrismaClientContacts,
    PrismaLocationContacts,
    PrismaAppointmentReminderSettings,
    PrismaReminderPreferences,
    PrismaReminderJournal,
  ],
};

export const appointmentReminderProviders = [
  PrismaAppointmentReminderSettings,
  PrismaReminderSchedule,
  PrismaReminderPreferences,
  PrismaReminderJournal,
  ScheduleReminderProvider,
  SendReminderProvider,
  SendVisitReminderProvider,
  SendVisitReminderConsumerProvider,
];
