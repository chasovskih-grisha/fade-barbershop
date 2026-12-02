// SendVisitReminder (T-5101): обидва канали SMS та email згідно preferences,
// journal ідемпотентний, причини skip.

import { REMINDER_DUE_EVENT_TYPE, type ReminderDuePayload } from './appointment-reminder-ports';
import type { HandleOutcome, NotificationEvent } from './send-booking-confirmation';
import type { EmailSender } from '../../shared/email/ports';
import type { SmsSender } from './booking-confirmation-sms';
import type { ClientContacts, LocationContacts, ServiceCatalog } from './booking-confirmation-ports';
import type { NotificationJournal } from './booking-confirmation-ports';
import type { AppointmentReminderSettingsPort } from '../domain/appointment-reminder-settings';
import type { ReminderPreferencesStore, ReminderJournal } from './send-reminder.use-case';
import { SendVisitReminder } from './send-visit-reminder';

const makeDueEvent = (overrides: Partial<NotificationEvent> = {}): NotificationEvent => ({
  id: 'evt-due-1',
  type: REMINDER_DUE_EVENT_TYPE,
  aggregateId: 'apt-1',
  payload: {
    appointmentId: 'apt-1',
    fireAt: '2026-10-01T10:00:00.000Z',
    start: '2026-10-02T10:00:00.000Z',
    locationId: 'loc-1',
    serviceId: 'svc-1',
  } satisfies ReminderDuePayload,
  ...overrides,
});

const makeDeps = (options: { smsFail?: boolean; emailFail?: boolean } = {}) => {
  const sms = {
    send: jest.fn(async () => { if (options.smsFail) throw new Error('sms down'); }),
  } as unknown as SmsSender;
  const email = {
    send: jest.fn(async () => { if (options.emailFail) throw new Error('email down'); }),
  } as unknown as EmailSender;
  const journal = {
    alreadyHandled: jest.fn().mockResolvedValue(false),
    markSent: jest.fn(),
  } as unknown as NotificationJournal;
  const clients = {
    findClientIdByAppointmentId: jest.fn().mockResolvedValue('client-1'),
    findPhoneByAppointmentId: jest.fn().mockResolvedValue('+380501112233'),
    findEmailByAppointmentId: jest.fn().mockResolvedValue('olena@example.com'),
    findNameByAppointmentId: jest.fn().mockResolvedValue('Олена'),
  } as unknown as ClientContacts;
  const locations = {
    findContacts: jest.fn().mockResolvedValue({ name: 'FADE Поділ', address: 'вул. Хрещатик 1', email: null }),
  } as unknown as LocationContacts;
  const services = {
    findName: jest.fn().mockResolvedValue('Стрижка'),
  } as unknown as ServiceCatalog;
  const settings = {
    get: jest.fn().mockResolvedValue({ channel: 'sms', leadMinutes: 24 * 60 }),
  } as unknown as AppointmentReminderSettingsPort;
  const preferences = {
    get: jest.fn().mockResolvedValue({ sms: true, email: true }),
  } as unknown as ReminderPreferencesStore;
  const reminderJournal = {
    record: jest.fn(),
  } as unknown as ReminderJournal;
  const now = () => new Date('2026-10-01T09:00:00.000Z');
  return { sms, email, journal, clients, locations, services, settings, preferences, reminderJournal, now };
};

describe('SendVisitReminder (T-5101)', () => {
  it('надсилає SMS і email клієнту, коли обидва канали увімкнені', async () => {
    const deps = makeDeps();
    const consumer = new SendVisitReminder({ ...deps, now: deps.now });
    const result = await consumer.handleOne(makeDueEvent());
    expect(result.handled).toBe(true);
    expect(result.reason).toBe('sent');
    expect(deps.sms.send).toHaveBeenCalled();
    expect(deps.email.send).toHaveBeenCalled();
    expect(deps.journal.markSent).toHaveBeenCalled();
  });

  it('поважає opt-out на обидва канали', async () => {
    const deps = makeDeps();
    deps.preferences.get = jest.fn().mockResolvedValue({ sms: false, email: false });
    const consumer = new SendVisitReminder({ ...deps, now: deps.now });
    const result = await consumer.handleOne(makeDueEvent());
    expect(result.handled).toBe(true);
    expect(result.reason).toBe('skipped');
    expect(deps.sms.send).not.toHaveBeenCalled();
    expect(deps.email.send).not.toHaveBeenCalled();
  });

  it('не надсилає прострочене нагадування', async () => {
    const deps = makeDeps();
    const event = makeDueEvent({ payload: { appointmentId: 'apt-1', fireAt: '2026-10-01T10:00:00.000Z', start: '2026-09-28T10:00:00.000Z', locationId: 'loc-1', serviceId: 'svc-1' } });
    const consumer = new SendVisitReminder({ ...deps, now: deps.now });
    const result = await consumer.handleOne(event);
    expect(result.handled).toBe(true);
    expect(result.reason).toBe('skipped');
    expect(deps.sms.send).not.toHaveBeenCalled();
    expect(deps.email.send).not.toHaveBeenCalled();
  });

  it('фіксує збій SMS але доставляє email → delivered, не retry', async () => {
    const deps = makeDeps({ smsFail: true });
    const consumer = new SendVisitReminder({ ...deps, now: deps.now });
    const result = await consumer.handleOne(makeDueEvent());
    expect(result.handled).toBe(true);
    expect(result.reason).toBe('sent');
    expect(deps.email.send).toHaveBeenCalled();
    expect(deps.journal.markSent).toHaveBeenCalled();
  });

  it('збій обох каналів → retry', async () => {
    const deps = makeDeps({ smsFail: true, emailFail: true });
    const consumer = new SendVisitReminder({ ...deps, now: deps.now });
    await expect(consumer.handleOne(makeDueEvent())).rejects.toThrow('reminder delivery failed');
    expect(deps.journal.markSent).not.toHaveBeenCalled();
  });

  it('ігнорує чужі типи подій', async () => {
    const deps = makeDeps();
    const consumer = new SendVisitReminder({ ...deps, now: deps.now });
    const event = makeDueEvent({ type: 'scheduling.appointment.booked' });
    const result = await consumer.handleOne(event);
    expect(result.handled).toBe(false);
    expect(result.reason).toBe('ignored');
    expect(deps.sms.send).not.toHaveBeenCalled();
    expect(deps.email.send).not.toHaveBeenCalled();
  });

  it('дубль за eventId: без SMS і email', async () => {
    const deps = makeDeps();
    deps.journal.alreadyHandled = jest.fn().mockResolvedValue(true);
    const consumer = new SendVisitReminder({ ...deps, now: deps.now });
    const result = await consumer.handleOne(makeDueEvent());
    expect(result.handled).toBe(false);
    expect(result.reason).toBe('duplicate');
    expect(deps.sms.send).not.toHaveBeenCalled();
    expect(deps.email.send).not.toHaveBeenCalled();
  });

  it('канал none → skipped без надсилання', async () => {
    const deps = makeDeps();
    deps.settings.get = jest.fn().mockResolvedValue({ channel: 'none', leadMinutes: 24 * 60 });
    const consumer = new SendVisitReminder({ ...deps, now: deps.now });
    const result = await consumer.handleOne(makeDueEvent());
    expect(result.handled).toBe(true);
    expect(result.reason).toBe('skipped');
    expect(deps.sms.send).not.toHaveBeenCalled();
    expect(deps.email.send).not.toHaveBeenCalled();
  });

  it('клієнт вимкнув SMS → email все одно надсилається', async () => {
    const deps = makeDeps();
    deps.preferences.get = jest.fn().mockResolvedValue({ sms: false, email: true });
    const consumer = new SendVisitReminder({ ...deps, now: deps.now });
    const result = await consumer.handleOne(makeDueEvent());
    expect(result.handled).toBe(true);
    expect(result.reason).toBe('sent');
    expect(deps.sms.send).not.toHaveBeenCalled();
    expect(deps.email.send).toHaveBeenCalled();
  });

  it('немає телефону але є email → email надсилається', async () => {
    const deps = makeDeps();
    deps.clients.findPhoneByAppointmentId = jest.fn().mockResolvedValue(null);
    const consumer = new SendVisitReminder({ ...deps, now: deps.now });
    const result = await consumer.handleOne(makeDueEvent());
    expect(result.handled).toBe(true);
    expect(result.reason).toBe('sent');
    expect(deps.email.send).toHaveBeenCalled();
  });
});
