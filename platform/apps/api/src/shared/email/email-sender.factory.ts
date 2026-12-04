// EmailSenderFactory — вибір реалізації за конфігом (T-4408, патерн ADR 0050):
// EMAIL_PROVIDER=console (дефолт) | mailpit (EMAIL_URL, дев Web UI 19096) |
// smtp | sendgrid (SENDGRID_API_KEY/SENDGRID_FROM — T-5101).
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
    if (provider === 'mailpit') {
      return new MailpitEmailSender(env.EMAIL_URL ?? env.MAILPIT_URL ?? 'http://localhost:19096');
    }
    if (provider === 'sendgrid') return new SendGridEmailSender(sendGridConfigFromEnv(env));
    if (provider === 'smtp') {
      if (!env.SMTP_URL) throw new Error('EMAIL_PROVIDER=smtp потребує SMTP_URL');
      const transporter = createTransport(env.SMTP_URL);
      return new SmtpEmailSender(transporter, env.EMAIL_FROM ?? 'no-reply@fade.com.ua');
    }
    return new ConsoleEmailSender();
  }
}
