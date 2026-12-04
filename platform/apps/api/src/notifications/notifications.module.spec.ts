// Wiring-регресія (патерн haircut-ai.module.spec): модуль резолвить споживача
// з EMAIL_SENDER/журналу/контактів, нагадування T-080 (планувальник і
// споживач reminder.due) та релей, а поллер не стартує в тестовому середовищі
// (інакше jest ловив би фонові опитування БД).

import { Test } from '@nestjs/testing';
import { NotificationsModule } from './notifications.module';
import { SendBookingConfirmation } from './application/send-booking-confirmation';
import { ScheduleAppointmentReminder } from './application/schedule-appointment-reminder';
import { SendAppointmentReminder } from './application/send-appointment-reminder';
import { SendVisitReminder } from './application/send-visit-reminder';
import { AppointmentPushNotification } from './application/appointment-push';
import { SendReminder } from './application/send-reminder.use-case';
import { MailpitSmsSender } from './infrastructure/mailpit-sms-sender';
import { OutboxNotificationsDispatcher } from './infrastructure/outbox-dispatcher';
import { TwilioSmsGateway } from './infrastructure/twilio-sms-gateway';
import { SMS_SENDER } from './notifications.tokens';
import { EMAIL_SENDER } from '../shared/email/email.tokens';
import { SendGridEmailSender } from '../shared/email/sendgrid-email.sender';

describe('NotificationsModule wiring', () => {
  it('резолвить споживачів і диспетчер; автостарт у тестах бездіяльний', async () => {
    const moduleRef = await Test.createTestingModule({ imports: [NotificationsModule] }).compile();

    expect(moduleRef.get(SendBookingConfirmation)).toBeInstanceOf(SendBookingConfirmation);
    expect(moduleRef.get(ScheduleAppointmentReminder)).toBeInstanceOf(ScheduleAppointmentReminder);
    expect(moduleRef.get(SendAppointmentReminder)).toBeInstanceOf(SendAppointmentReminder);
    expect(moduleRef.get(SendVisitReminder)).toBeInstanceOf(SendVisitReminder);
    expect(moduleRef.get(AppointmentPushNotification)).toBeInstanceOf(AppointmentPushNotification);
    // T-5101: нагадування резолвиться на тих самих портах, що й решта каналів.
    expect(moduleRef.get(SendReminder)).toBeInstanceOf(SendReminder);
    // Дефолтний SMS-транспорт у тестах — Mailpit (SMS_PROVIDER не заданий).
    expect(moduleRef.get(SMS_SENDER)).toBeInstanceOf(MailpitSmsSender);
    expect(moduleRef.get(OutboxNotificationsDispatcher)).toBeInstanceOf(
      OutboxNotificationsDispatcher
    );
    expect(() =>
      moduleRef.get(OutboxNotificationsDispatcher).onApplicationBootstrap()
    ).not.toThrow();

    await moduleRef.close();
  });

  it('SMS_PROVIDER=twilio та EMAIL_PROVIDER=sendgrid дають прод-транспорти', async () => {
    const env = {
      SMS_PROVIDER: 'twilio',
      TWILIO_ACCOUNT_SID: 'AC00000000000000000000000000000000',
      TWILIO_AUTH_TOKEN: 'token',
      TWILIO_FROM: '+380441112233',
      EMAIL_PROVIDER: 'sendgrid',
      SENDGRID_API_KEY: 'SG.key',
      SENDGRID_FROM: 'no-reply@fade.ua',
    };
    const saved = Object.keys(env).map((key) => [key, process.env[key]] as const);
    Object.assign(process.env, env);
    try {
      const moduleRef = await Test.createTestingModule({ imports: [NotificationsModule] }).compile();
      expect(moduleRef.get(SMS_SENDER)).toBeInstanceOf(TwilioSmsGateway);
      expect(moduleRef.get(EMAIL_SENDER)).toBeInstanceOf(SendGridEmailSender);
      await moduleRef.close();
    } finally {
      for (const [key, value] of saved) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    }
  });
});
