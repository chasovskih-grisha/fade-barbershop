// SmsSenderFactory — вибір реалізації порту SmsSender за конфігом (T-5101,
// патерн EmailSenderFactory T-4408): SMS_PROVIDER=mailpit (дефолт dev/test,
// «SMS як email» у Web UI 19096) | twilio (прод, env TWILIO_*).
//
// Невідоме значення — помилка, а не тихий відкат у Mailpit: мовчазна деградація
// каналу вже коштувала розслідування (журнал 2026-09-29, EMAIL_PROVIDER).

import { Injectable } from '@nestjs/common';
import type { SmsSender } from '../application/booking-confirmation-sms';
import { MailpitSmsSender } from './mailpit-sms-sender';
import { TwilioSmsGateway, twilioConfigFromEnv } from './twilio-sms-gateway';

export type SmsProviderName = 'mailpit' | 'twilio';

export const SMS_PROVIDERS: readonly SmsProviderName[] = ['mailpit', 'twilio'];

@Injectable()
export class SmsSenderFactory {
  build(env: NodeJS.ProcessEnv = process.env): SmsSender {
    const provider = (env.SMS_PROVIDER ?? 'mailpit') as SmsProviderName;
    const isProd = env.NODE_ENV === 'production';
    if (isProd && provider === 'mailpit') {
      throw new Error("SMS_PROVIDER обов'язковий у PRODUCTION. Встановіть SMS_PROVIDER=twilio");
    }
    if (provider === 'mailpit') {
      return new MailpitSmsSender(env.MAILPIT_URL ?? 'http://localhost:19096');
    }
    if (provider === 'twilio') return new TwilioSmsGateway(twilioConfigFromEnv(env));
    if (isProd) {
      throw new Error('SMS_PROVIDER=' + provider + ' невідомий у PRODUCTION (allowed: mailpit, twilio)');
    }
    throw new Error('SMS_PROVIDER=' + provider + ' невідомий (allowed: mailpit, twilio)');
  }
}
