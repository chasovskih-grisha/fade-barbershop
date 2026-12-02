// SendGrid як реалізація порту EmailSender (T-5101).
//
// Існуючі реалізації — console (dev), mailpit (dev/test), smtp (прод T-4202).
// SendGrid потрібен там, де лист мусить мати HTML і посилання на перенесення, і
// де доставку треба бачити в журналі провайдера. Як і Twilio: тільки транспорт,
// без рішень про те, кому і коли надсилати.
//
// Живе поруч з іншими транспортами спільного порту (T-4408): вибір провайдера —
// EMAIL_PROVIDER=sendgrid, і жоден контекст не імпортує цей клас напряму.

import { Injectable } from '@nestjs/common';
import type { EmailInput, EmailSender } from './ports';

const SENDGRID_API = 'https://api.sendgrid.com/v3/mail/send';
const TIMEOUT_MS = 5000;

export interface SendGridConfig {
  readonly apiKey: string;
  readonly from: string;
  readonly fromName?: string;
  readonly fetchImpl?: typeof fetch;
}

export function sendGridConfigFromEnv(env: NodeJS.ProcessEnv = process.env): SendGridConfig {
  const apiKey = env.SENDGRID_API_KEY ?? '';
  const from = env.SENDGRID_FROM ?? '';
  const fromName = env.SENDGRID_FROM_NAME;
  return { apiKey, from, ...(fromName ? { fromName } : {}) };
}

@Injectable()
export class SendGridEmailSender implements EmailSender {
  private readonly fetchImpl: typeof fetch;

  constructor(private readonly config: SendGridConfig) {
    if (!config.apiKey) throw new Error('SendGridEmailSender: SENDGRID_API_KEY is required');
    if (!config.from) throw new Error('SendGridEmailSender: SENDGRID_FROM is required');
    this.fetchImpl = config.fetchImpl ?? fetch;
  }

  async send(input: EmailInput): Promise<void> {
    // HTML опційний у контракті порту: текстові листи першокласні, і порожній
    // html-блок SendGrid відкине як невалідний вміст.
    const content = [
      { type: 'text/plain', value: input.text },
      ...(input.html ? [{ type: 'text/html', value: input.html }] : []),
    ];

    const response = await this.fetchImpl(SENDGRID_API, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${this.config.apiKey}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: input.to }] }],
        from: {
          email: this.config.from,
          ...(this.config.fromName ? { name: this.config.fromName } : {}),
        },
        subject: input.subject,
        content,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    // SendGrid відповідає 202 Accepted на прийнятий лист; ok покриває і його.
    if (!response.ok) {
      const detail = await response.text();
      throw new Error(
        `SendGrid HTTP ${response.status}${detail ? `: ${detail.slice(0, 200)}` : ''}`
      );
    }
  }
}
