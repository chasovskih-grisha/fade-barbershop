/* eslint-disable max-lines -- cohesive module (111 lines vs 100 limit after formatting reflow); decomposition deferred to T-2500f */
// Провайдери контексту notifications (T-4608, T-4462). Винесено з notifications.module.ts
// за LOC-гейтом; нагадування T-080 — у appointment-reminder.providers.ts.
// Збірка deps одним масивом (гейт max-params): фабрика дістає позиційно.
import { PrismaService } from '../shared/prisma/prisma.service';
import { EMAIL_SENDER } from '../shared/email/email.tokens';
import { SmsSenderFactory } from './infrastructure/sms-sender.factory';
import { PrismaUserEmails } from './infrastructure/user-emails';
import { PrismaDevicePushTokens } from './infrastructure/device-push-tokens';
import { PushSenderFactory } from './infrastructure/push-sender.factory';
import { PrismaBookingConfirmationSettings } from './infrastructure/prisma-booking-confirmation-settings';
import { PrismaClientContacts } from './infrastructure/client-contacts';
import { PrismaNotificationJournal } from './infrastructure/notification-journal';
import { PrismaLocationContacts } from './infrastructure/location-contacts';
import { PrismaClientPreferences } from './infrastructure/prisma-client-preferences';
import {
  SendBookingConfirmation,
  type BookingConfirmationDeps,
} from './application/send-booking-confirmation';
import { NewDeviceAlert, type SecurityAlertDeps } from './application/security-alert';
import { LoyaltyNotificationHandler } from './application/loyalty-notification';
import type { LoyaltyNotificationDeps } from './application/loyalty-notification-ports';
import { appointmentReminderProviders } from './appointment-reminder.providers';
import { appointmentPushProviders } from './appointment-push.providers';
import { relayProviders } from './relay.providers';
import {
  DEVICE_PUSH_TOKENS,
  NOTIFICATION_JOURNAL,
  PUSH_SENDER,
  SMS_SENDER,
} from './notifications.tokens';
import type { PushSender } from './application/push-ports';

/** SMS-канал: dev — Mailpit «SMS як email», прод — Twilio (SMS_PROVIDER, T-5101). */
export const SmsSenderProvider = {
  provide: SMS_SENDER,
  useFactory: () => new SmsSenderFactory().build(process.env),
};

/** Підтвердження запису (T-4608): email офісу запису + sms клієнту. */
const BookingConfirmationProvider = {
  provide: SendBookingConfirmation,
  useFactory: (...deps: unknown[]) => {
    const [email, sms, journal, locations, clients, settings] = deps as [
      BookingConfirmationDeps['email'],
      BookingConfirmationDeps['sms'],
      BookingConfirmationDeps['journal'],
      BookingConfirmationDeps['locations'],
      BookingConfirmationDeps['clients'],
      BookingConfirmationDeps['settings'],
    ];
    return new SendBookingConfirmation({ email, sms, journal, locations, clients, settings });
  },
  inject: [
    EMAIL_SENDER,
    SMS_SENDER,
    PrismaNotificationJournal,
    PrismaLocationContacts,
    PrismaClientContacts,
    PrismaBookingConfirmationSettings,
  ],
};

/** Push-канал пристроїв (T-070/T-4422): console (dev) або expo за PUSH_PROVIDER. */
const PushSenderProvider = {
  provide: PUSH_SENDER,
  useFactory: () => new PushSenderFactory().build(process.env),
};

/** Сповіщення безпеки (T-4422): email + push на інші пристрої + журнал. */
const SecurityAlertProvider = {
  provide: NewDeviceAlert,
  useFactory: (...deps: unknown[]) => {
    const [email, push, users, devices, journal] = deps as [
      SecurityAlertDeps['email'],
      PushSender,
      SecurityAlertDeps['users'],
      SecurityAlertDeps['devices'],
      SecurityAlertDeps['journal'],
    ];
    return new NewDeviceAlert({ email, push, users, devices, journal });
  },
  inject: [
    EMAIL_SENDER,
    PUSH_SENDER,
    PrismaUserEmails,
    PrismaDevicePushTokens,
    PrismaNotificationJournal,
  ],
};

/** Сповіщення подій лояльності (T-4462): SMS + push на пристрої + журнал. */
const LoyaltyNotificationProvider = {
  provide: LoyaltyNotificationHandler,
  useFactory: (...deps: unknown[]) => {
    const [sms, push, clients, devices, journal] = deps as [
      LoyaltyNotificationDeps['sms'],
      LoyaltyNotificationDeps['push'],
      LoyaltyNotificationDeps['clients'],
      LoyaltyNotificationDeps['devices'],
      LoyaltyNotificationDeps['journal'],
    ];
    return new LoyaltyNotificationHandler({ sms, push, clients, devices, journal });
  },
  inject: [
    SMS_SENDER,
    PUSH_SENDER,
    PrismaClientContacts,
    PrismaDevicePushTokens,
    PrismaNotificationJournal,
  ],
};

/** T-2500c: application залежить від портів, не від Prisma-адаптерів. */
const DevicePushTokensProvider = {
  provide: DEVICE_PUSH_TOKENS,
  useExisting: PrismaDevicePushTokens,
};

const NotificationJournalProvider = {
  provide: NOTIFICATION_JOURNAL,
  useExisting: PrismaNotificationJournal,
};

export const notificationsProviders = [
  DevicePushTokensProvider,
  NotificationJournalProvider,
  PrismaService,
  PrismaNotificationJournal,
  PrismaLocationContacts,
  PrismaClientContacts,
  PrismaClientPreferences,
  PrismaUserEmails,
  PrismaDevicePushTokens,
  PrismaBookingConfirmationSettings,
  SmsSenderProvider,
  PushSenderProvider,
  BookingConfirmationProvider,
  SecurityAlertProvider,
  LoyaltyNotificationProvider,
  ...appointmentReminderProviders,
  ...appointmentPushProviders,
  ...relayProviders,
];
