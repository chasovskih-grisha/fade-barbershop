// T-5101: вибір SMS-транспорту за SMS_PROVIDER — dev Mailpit, прод Twilio.
// Невідомий провайдер і неповний Twilio-конфіг падають голосно: тихий відкат у
// Mailpit означав би, що прод «надсилає» SMS у Web UI dev-контейнера.

import { MailpitSmsSender } from './mailpit-sms-sender';
import { SmsSenderFactory, SMS_PROVIDERS } from './sms-sender.factory';
import { TwilioSmsGateway } from './twilio-sms-gateway';

const TWILIO_ENV = {
  SMS_PROVIDER: 'twilio',
  TWILIO_ACCOUNT_SID: 'AC00000000000000000000000000000000',
  TWILIO_AUTH_TOKEN: 'token',
  TWILIO_FROM: '+380441112233',
};

describe('SmsSenderFactory (T-5101)', () => {
  it('дефолт — Mailpit «SMS як email»', () => {
    expect(new SmsSenderFactory().build({})).toBeInstanceOf(MailpitSmsSender);
  });

  it('SMS_PROVIDER=mailpit → Mailpit на MAILPIT_URL', () => {
    const sender = new SmsSenderFactory().build({
      SMS_PROVIDER: 'mailpit',
      MAILPIT_URL: 'http://mp:8025',
    });
    expect(sender).toBeInstanceOf(MailpitSmsSender);
  });

  it('SMS_PROVIDER=twilio → Twilio з env', () => {
    expect(new SmsSenderFactory().build(TWILIO_ENV)).toBeInstanceOf(TwilioSmsGateway);
  });

  it('twilio без креденшелів → помилка конфіга, не Mailpit', () => {
    expect(() => new SmsSenderFactory().build({ SMS_PROVIDER: 'twilio' })).toThrow(
      'TWILIO_ACCOUNT_SID is required'
    );
  });

  it('невідомий провайдер → помилка з переліком дозволених', () => {
    expect(() => new SmsSenderFactory().build({ SMS_PROVIDER: 'smsclub' })).toThrow(
      `SMS_PROVIDER=smsclub невідомий (allowed: ${SMS_PROVIDERS.join(', ')})`
    );
  });
});
