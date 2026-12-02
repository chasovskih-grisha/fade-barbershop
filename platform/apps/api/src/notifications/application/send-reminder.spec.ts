// T-5101: нагадування про візит — розклад, згода клієнта, доставка каналами,
// повтор при збої, журнал спроб. Тут перевіряються саме правила, а не HTTP:
// провайдери підмінені фейками, час — фіксований.

import type { EmailInput } from '../../shared/email/ports';
import type { SmsInput } from './booking-confirmation-sms';
import {
  DEFAULT_REMINDER_LEAD_HOURS,
  SendReminder,
  reminderEmailSubject,
  reminderFireAt,
  reminderSmsText,
  type ReminderAppointment,
  type ReminderDelivery,
  type ReminderPreferences,
} from './send-reminder.use-case';
import { SendGridEmailSender } from '../../shared/email/sendgrid-email.sender';
import { TwilioSmsGateway, isE164 } from '../infrastructure/twilio-sms-gateway';

/** Перший елемент, який тест очікує побачити; без `!` і без мовчазного undefined. */
const at = <T>(items: readonly T[], index = 0): T => {
  const item = items[index];
  if (item === undefined) throw new Error(`missing item ${index}`);
  return item;
};

const START = '2026-12-05T12:00:00.000Z';
const NOW = new Date('2026-12-01T09:00:00.000Z');

const appointment = (overrides: Partial<ReminderAppointment> = {}): ReminderAppointment => ({
  id: 'apt-1',
  clientId: 'client-1',
  clientName: 'Олена',
  start: START,
  locationName: 'FADE Поділ',
  serviceName: 'Стрижка',
  rescheduleUrl: 'https://fade.ua/account/visits/apt-1/reschedule',
  phone: '+380671112233',
  email: 'olena@example.com',
  ...overrides,
});

const prefs = (overrides: Partial<ReminderPreferences> = {}): ReminderPreferences => ({
  sms: true,
  email: true,
  ...overrides,
});

class FakeSms {
  readonly sent: SmsInput[] = [];
  failures = 0;

  async send(input: SmsInput): Promise<void> {
    if (this.failures > 0) {
      this.failures -= 1;
      throw new Error('sms provider down');
    }
    this.sent.push(input);
  }
}

class FakeEmail {
  readonly sent: EmailInput[] = [];
  failures = 0;

  async send(input: EmailInput): Promise<void> {
    if (this.failures > 0) {
      this.failures -= 1;
      throw new Error('email provider down');
    }
    this.sent.push(input);
  }
}

class FakeJournal {
  readonly records: ReminderDelivery[] = [];

  async record(delivery: ReminderDelivery): Promise<void> {
    this.records.push(delivery);
  }
}

const setup = (options: { prefs?: ReminderPreferences } = {}) => {
  const sms = new FakeSms();
  const email = new FakeEmail();
  const journal = new FakeJournal();
  const useCase = new SendReminder({
    sms,
    email,
    journal,
    preferences: { get: async () => options.prefs ?? prefs() },
    now: () => NOW,
  });
  return { sms, email, journal, useCase };
};

describe('SendReminder (T-5101)', () => {
  it('планує нагадування за 24 години до візиту', () => {
    expect(reminderFireAt(START, DEFAULT_REMINDER_LEAD_HOURS)).toBe('2026-12-04T12:00:00.000Z');
    expect(reminderFireAt(START, 12)).toBe('2026-12-05T00:00:00.000Z');
    expect(reminderFireAt(START, 48)).toBe('2026-12-03T12:00:00.000Z');
  });

  it('надсилає SMS і лист із деталями та посиланням на перенесення', async () => {
    const { sms, email, journal, useCase } = setup();

    const result = await useCase.execute({ appointment: appointment() });

    expect(result.sent).toBe(true);
    expect(result.reason).toBe('delivered');
    expect(result.channels).toEqual({ sms: 'sent', email: 'sent' });
    expect(sms.sent).toHaveLength(1);
    const smsMessage = at(sms.sent);
    expect(smsMessage.to).toBe('+380671112233');
    expect(smsMessage.text).toContain('FADE: нагадування про візит за 24 год');
    const letter = at(email.sent);
    expect(letter.subject).toBe(reminderEmailSubject(appointment()));
    expect(letter.text).toContain('https://fade.ua/account/visits/apt-1/reschedule');
    // HTML листа збирає Liquid-шаблон модуля, не use case.
    expect(letter.html).toBeUndefined();
    expect(at(journal.records).recipient).toBe('+380671112233');
    expect(journal.records.map((record) => record.status)).toEqual(['sent', 'sent']);
  });

  it('не надсилає прострочене нагадування (візит раніше за інтервал)', async () => {
    const { sms, email, useCase } = setup();

    const result = await useCase.execute({
      appointment: appointment({ start: '2026-12-01T20:00:00.000Z' }),
    });

    expect(result.sent).toBe(false);
    expect(result.reason).toBe('too-late');
    expect(sms.sent).toHaveLength(0);
    expect(email.sent).toHaveLength(0);
  });

  it('поважає opt-out на обидва канали', async () => {
    const { sms, email, journal, useCase } = setup({ prefs: prefs({ sms: false, email: false }) });

    const result = await useCase.execute({ appointment: appointment() });

    expect(result.sent).toBe(false);
    expect(result.reason).toBe('opted-out');
    expect(sms.sent).toHaveLength(0);
    expect(email.sent).toHaveLength(0);
    expect(journal.records.map((record) => record.status)).toEqual(['skipped', 'skipped']);
  });

  it('надсилає лише тим каналом, де є контакт', async () => {
    const { sms, email, useCase } = setup();
    const { phone: _phone, ...withoutPhone } = appointment();

    const result = await useCase.execute({ appointment: withoutPhone });

    expect(result.channels).toEqual({ sms: 'skipped', email: 'sent' });
    expect(sms.sent).toHaveLength(0);
    expect(email.sent).toHaveLength(1);
  });

  it('фіксує збій провайдера зі статусом failed', async () => {
    const { sms, email, journal, useCase } = setup();
    sms.failures = 1;

    const result = await useCase.execute({ appointment: appointment() });

    expect(result.channels.sms).toBe('failed');
    expect(result.sent).toBe(true); // лист дійшов — канали незалежні
    const smsRecord = journal.records.find((record) => record.channel === 'sms');
    expect(smsRecord).toMatchObject({ status: 'failed', attempts: 1, detail: 'sms provider down' });
    expect(smsRecord).toBeDefined();
    expect(email.sent).toHaveLength(1);
  });

  it('відхиляє інтервал поза набором 12/24/48', async () => {
    const { useCase } = setup();

    await expect(useCase.execute({ appointment: appointment(), leadHours: 36 })).rejects.toThrow(
      /Invalid reminder lead time/
    );
  });

  it('текст SMS містить час, локацію та послугу', () => {
    const text = reminderSmsText(appointment(), 24);
    expect(text.split('\n')).toHaveLength(3);
    expect(text).toContain('FADE Поділ, Стрижка');
  });
});

describe('TwilioSmsGateway (T-5101)', () => {
  const config = {
    accountSid: 'AC123',
    authToken: 'secret',
    from: '+380441112233',
  };

  it('перевіряє E.164 на вході та на відправнику', () => {
    expect(isE164('+380671112233')).toBe(true);
    expect(isE164('380671112233')).toBe(false);
    expect(() => new TwilioSmsGateway({ ...config, from: '0441112233' })).toThrow(/E\.164/);
    expect(() => new TwilioSmsGateway({ ...config, authToken: '' })).toThrow(/required/);
  });

  it('викликає Twilio API з Basic-авторизацією і тілом форми', async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    const fetchImpl = (async (url: string | URL | Request, init?: RequestInit) => {
      calls.push({ url: String(url), init: init ?? {} });
      return { ok: true, status: 201, text: async () => '' } as Response;
    }) as unknown as typeof fetch;
    const gateway = new TwilioSmsGateway({ ...config, fetchImpl });

    await gateway.send({ to: '+380671112233', text: 'FADE: нагадування' });

    expect(calls).toHaveLength(1);
    const call = at(calls);
    expect(call.url).toBe('https://api.twilio.com/2010-04-01/Accounts/AC123/Messages.json');
    const body = call.init.body as URLSearchParams;
    expect(body.get('To')).toBe('+380671112233');
    expect(body.get('From')).toBe('+380441112233');
    expect(body.get('Body')).toBe('FADE: нагадування');
    const headers = call.init.headers as Record<string, string>;
    expect(headers.authorization).toMatch(/^Basic /);
  });

  it('кидає помилку з кодом провайдера замість тихого пропуску', async () => {
    const fetchImpl = (async () =>
      ({ ok: false, status: 400, text: async () => '{"code":21610}' }) as Response) as unknown as typeof fetch;
    const gateway = new TwilioSmsGateway({ ...config, fetchImpl });

    await expect(gateway.send({ to: '+380671112233', text: 'x' })).rejects.toThrow(/21610/);
  });
});

describe('SendGridEmailSender (T-5101)', () => {
  const config = { apiKey: 'SG.key', from: 'hello@fade.ua' };

  it('відправляє лист і приймає 202 Accepted', async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    const fetchImpl = (async (url: string | URL | Request, init?: RequestInit) => {
      calls.push({ url: String(url), init: init ?? {} });
      return { ok: true, status: 202, text: async () => '' } as Response;
    }) as unknown as typeof fetch;
    const gateway = new SendGridEmailSender({ ...config, fetchImpl });

    await gateway.send({ to: 'olena@example.com', subject: 'Нагадування', text: 'текст' });

    const call = at(calls);
    expect(call.url).toBe('https://api.sendgrid.com/v3/mail/send');
    const body = JSON.parse(String(call.init.body));
    expect(body.personalizations[0].to[0].email).toBe('olena@example.com');
    expect(body.from.email).toBe('hello@fade.ua');
    expect(body.content).toEqual([{ type: 'text/plain', value: 'текст' }]);
  });

  it('додає html-блок, коли він є', async () => {
    const fetchImpl = (async () =>
      ({ ok: true, status: 202, text: async () => '' }) as Response) as unknown as typeof fetch;
    const gateway = new SendGridEmailSender({ ...config, fetchImpl });
    const calls: RequestInit[] = [];
    const spy = (async (_url: string | URL | Request, init?: RequestInit) => {
      calls.push(init ?? {});
      return { ok: true, status: 202, text: async () => '' } as Response;
    }) as unknown as typeof fetch;
    const withSpy = new SendGridEmailSender({ ...config, fetchImpl: spy });

    await withSpy.send({ to: 'a@b.c', subject: 's', text: 't', html: '<p>h</p>' });

    expect(JSON.parse(String(at(calls).body)).content).toHaveLength(2);
    await gateway.send({ to: 'a@b.c', subject: 's', text: 't' });
  });

  it('кидає помилку на відмову провайдера', async () => {
    const fetchImpl = (async () =>
      ({ ok: false, status: 401, text: async () => 'bad key' }) as Response) as unknown as typeof fetch;
    const gateway = new SendGridEmailSender({ ...config, fetchImpl });

    await expect(
      gateway.send({ to: 'a@b.c', subject: 's', text: 't' })
    ).rejects.toThrow(/SendGrid HTTP 401/);
  });

  it('не створюється без ключа', () => {
    expect(() => new SendGridEmailSender({ apiKey: '', from: 'a@b.c' })).toThrow(
      'SENDGRID_API_KEY is required'
    );
  });
});
