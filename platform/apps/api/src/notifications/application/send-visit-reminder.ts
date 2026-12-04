// Споживач відкладеної події нагадування (T-5101): «notification.reminder.due»,
// яку релей бачить після availableAt → SMS + email клієнту. Замінює
// SendAppointmentReminder (T-080) на багатоканальний варіант: той самий
// контракт handleOne, той самий журнал ідемпотентності, але доставка йде
// через SendReminder, який поважає вподобання клієнта і пише свій журнал.

import type { HandleOutcome, NotificationEvent } from './send-booking-confirmation';
import { REMINDER_DUE_EVENT_TYPE, type ReminderDuePayload } from './appointment-reminder-ports';
import type { EmailSender } from '../../shared/email/ports';
import type { SmsSender } from './booking-confirmation-sms';
import type { ClientContacts, LocationContacts, ServiceCatalog } from './booking-confirmation-ports';
import type { NotificationJournal } from './booking-confirmation-ports';
import type { AppointmentReminderSettingsPort } from '../domain/appointment-reminder-settings';
import type { ReminderPreferencesStore, ReminderJournal } from './send-reminder.use-case';
import { SendReminder } from './send-reminder.use-case';

export interface SendVisitReminderDeps {
  sms: SmsSender;
  email: EmailSender;
  journal: NotificationJournal;
  clients: ClientContacts;
  locations: LocationContacts;
  services?: ServiceCatalog;
  settings: AppointmentReminderSettingsPort;
  preferences: ReminderPreferencesStore;
  reminderJournal: ReminderJournal;
  now?: () => Date;
}

export class SendVisitReminder {
  private readonly sendReminder: SendReminder;

  constructor(private readonly deps: SendVisitReminderDeps) {
    const reminderDeps: {
      sms: SmsSender;
      email: EmailSender;
      preferences: ReminderPreferencesStore;
      journal: ReminderJournal;
      now?: () => Date;
    } = {
      sms: deps.sms,
      email: deps.email,
      preferences: deps.preferences,
      journal: deps.reminderJournal,
    };
    if (deps.now) reminderDeps.now = deps.now;
    this.sendReminder = new SendReminder(reminderDeps);
  }

  async handleOne(event: NotificationEvent): Promise<HandleOutcome> {
    if (event.type !== REMINDER_DUE_EVENT_TYPE) return { handled: false, reason: 'ignored' };
    if (await this.deps.journal.alreadyHandled(event.id))
      return { handled: false, reason: 'duplicate' };

    const settings = await this.deps.settings.get();
    if (settings.channel === 'none') {
      await this.mark(event, '', 'канал нагадувань вимкнено в адмінці');
      return { handled: true, reason: 'skipped' };
    }

    const payload = (event.payload ?? {}) as ReminderDuePayload;
    const appointmentId = payload.appointmentId ?? event.aggregateId;

    const clientId = await this.deps.clients.findClientIdByAppointmentId(appointmentId);
    const phone = await this.deps.clients.findPhoneByAppointmentId(appointmentId);
    const emailAddr = await this.deps.clients.findEmailByAppointmentId(appointmentId);
    const clientName = await this.deps.clients.findNameByAppointmentId(appointmentId);
    const locationContacts = payload.locationId
      ? await this.deps.locations.findContacts(payload.locationId)
      : null;
    const serviceName = payload.serviceId && this.deps.services
      ? await this.deps.services.findName(payload.serviceId)
      : null;

    const start = payload.start ?? new Date().toISOString();
    const leadHoursRaw = Math.round(settings.leadMinutes / 60);
    const leadHours = ([12, 24, 48] as const).includes(leadHoursRaw as 12 | 24 | 48)
      ? (leadHoursRaw as 12 | 24 | 48)
      : 24;

    const appointment = {
      id: appointmentId,
      clientId: clientId ?? '',
      clientName: clientName ?? '',
      start,
      locationName: locationContacts?.name ?? '',
      serviceName: serviceName ?? '',
      rescheduleUrl: `https://fade.ua/account/visits/${appointmentId}/reschedule`,
      ...(phone ? { phone } : {}),
      ...(emailAddr ? { email: emailAddr } : {}),
    };

    const result = await this.sendReminder.execute({ appointment, leadHours });

    if (result.reason === 'too-late') {
      await this.mark(event, '', 'нагадування прострочене');
      return { handled: true, reason: 'skipped' };
    }

    if (result.reason === 'failed') {
      throw new Error('reminder delivery failed');
    }

    if (result.reason === 'opted-out' || result.reason === 'no-contact') {
      await this.mark(event, '', result.reason === 'opted-out' ? 'клієнт відмовився' : 'немає контактів');
      return { handled: true, reason: 'skipped' };
    }

    const recipient = result.channels.sms === 'sent'
      ? (phone ?? '')
      : (emailAddr ?? '');
    await this.mark(event, recipient, 'sent');
    return { handled: true, reason: 'sent', recipient };
  }

  private async mark(event: NotificationEvent, recipient: string, detail: string): Promise<void> {
    await this.deps.journal.markSent({
      eventId: event.id,
      type: event.type,
      channel: recipient ? 'both' : 'none',
      recipient,
      subject: '',
      detail,
    });
  }
}
