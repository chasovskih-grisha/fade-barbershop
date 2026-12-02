// EmailSenderFactory — вибір реалізації за конфігом (T-4408, патерн ADR 0050):
// EMAIL_PROVIDER=console (дефолт) | mailpit (EMAIL_URL, дев Web UI 19096) |
// smtp | sendgrid (SENDGRID_API_KEY/SENDGRID_FROM — T-5101).
// У PRODUCTION — EMAIL_PROVIDER обов'язково: sendgrid або smtp.
// В development/testing — console/mailpit використовуються як fallback.
import { Injectable } from '@nestjs/common';
import { createTransport } from 'nodemailer';
import { ConsoleEmailSender } from './console-email.sender';
import { MailpitEmailSender } from './mailpit-email.sender';
import { SendGridEmailSender, sendGridConfigFromEnv } from './sendgrid-email.sender';
import { SmtpEmailSender } from './smtp-email.sender';
import type { EmailSender, EmailProviderName } from './ports';
@Injectable()
export class EmailSenderFactory {
  build(env: NodeJS.ProcessEnv = process.env): EmailSender {
    const provider = (env.EMAIL_PROVIDER ?? 'console') as EmailProviderName;
    const isProd = env.NODE_ENV === 'production';
    if (isProd && provider === 'console') {
      throw new Error("EMAIL_PROVIDER обов'язковий у PRODUCTION. Встановіть EMAIL_PROVIDER=sendgrid або EMAIL_PROVIDER=smtp");
    }
    if (provider === 'mailpit') {
      return new MailpitEmailSender(env.EMAIL_URL ?? env.MAILPIT_URL ?? 'http://localhost:19096');
    }
    if (provider === 'sendgrid') return new SendGridEmailSender(sendGridConfigFromEnv(env));
    if (provider === 'smtp') {
      if (!env.SMTP_URL) throw new Error('EMAIL_PROVIDER=smtp потребує SMTP_URL');
      const transporter = createTransport(env.SMTP_URL);
      return new SmtpEmailSender(transporter, env.EMAIL_FROM ?? 'no-reply@fade.com.ua');
    }
    if (isProd) {
      throw new Error('EMAIL_PROVIDER=' + provider + ' невідомий у PRODUCTION (allowed: console, mailpit, sendgrid, smtp)');
    }
    return new ConsoleEmailSender();
  }
}
