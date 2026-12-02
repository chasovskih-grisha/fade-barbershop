// T-5101: Twilio як прод-реалізація порту SmsSender.
//
// Dev-канал — MailpitSmsSender (SMS як email у Web UI). Прод-канал мусить мати
// той самий контракт, тому тут лише HTTP-виклик і перевірка входу: ніякої
// логіки нагадувань, жодних рішень «кому і коли». Помилку провайдера не ковтаємо
// — use case рахує спроби й пише журнал, інакше «не дійшло» стане невидимим.

import { Injectable } from '@nestjs/common';
import type { SmsInput, SmsSender } from '../application/booking-confirmation-sms';

const TWILIO_API = 'https://api.twilio.com/2010-04-01/Accounts';
const TIMEOUT_MS = 5000;

export interface TwilioConfig {
  readonly accountSid: string;
  readonly authToken: string;
  /** Номер відправника у форматі E.164, наприклад +380... */
  readonly from: string;
  readonly fetchImpl?: typeof fetch;
}

/** E.164: «+», код країни без нуля, 7–15 цифр загалом. */
export const isE164 = (value: string): boolean => /^\+[1-9]\d{6,14}$/.test(value);

export function twilioConfigFromEnv(env: NodeJS.ProcessEnv = process.env): TwilioConfig {
  const accountSid = env.TWILIO_ACCOUNT_SID ?? '';
  const authToken = env.TWILIO_AUTH_TOKEN ?? '';
  const from = env.TWILIO_FROM ?? '';
  return { accountSid, authToken, from };
}

@Injectable()
export class TwilioSmsGateway implements SmsSender {
  private readonly fetchImpl: typeof fetch;

  constructor(private readonly config: TwilioConfig) {
    for (const [name, value] of [
      ['TWILIO_ACCOUNT_SID', config.accountSid],
      ['TWILIO_AUTH_TOKEN', config.authToken],
      ['TWILIO_FROM', config.from],
    ] as const) {
      if (!value) throw new Error(`TwilioSmsGateway: ${name} is required`);
    }
    if (!isE164(config.from)) {
      throw new Error('TwilioSmsGateway: TWILIO_FROM must be an E.164 number');
    }
    this.fetchImpl = config.fetchImpl ?? fetch;
  }

  async send(input: SmsInput): Promise<void> {
    if (!isE164(input.to)) throw new Error(`TwilioSmsGateway: ${input.to} is not an E.164 number`);

    const url = `${TWILIO_API}/${this.config.accountSid}/Messages.json`;
    const body = new URLSearchParams({
      To: input.to,
      From: this.config.from,
      Body: input.text,
    });
    const credentials = Buffer.from(
      `${this.config.accountSid}:${this.config.authToken}`,
      'utf8'
    ).toString('base64');

    const response = await this.fetchImpl(url, {
      method: 'POST',
      headers: {
        authorization: `Basic ${credentials}`,
        'content-type': 'application/x-www-form-urlencoded',
      },
      body,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) {
      // Тіло Twilio містить код помилки (21610 — клієнт відписався); без нього
      // розбір інциденту починається з нуля.
      const detail = await response.text();
      throw new Error(`Twilio HTTP ${response.status}${detail ? `: ${detail.slice(0, 200)}` : ''}`);
    }
  }
}
