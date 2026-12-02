// T-5101: автоматичне нагадування про візит.
//
// Нагадування — не новий канал, а розклад: та сама подія візиту вже планується
// в outbox (T-080), тут вирішується, коли саме нагадати, яким каналом і чи
// взагалі можна (opt-out). Тому use case знає лише порти `SmsSender` і
// `EmailSender` (T-4408) та журнал доставки, а не конкретних провайдерів:
// Twilio і SendGrid — інфраструктура, а не бізнес-правило.
//
// Два правила, які легко зламати і важко помітити:
// 1. Прострочене нагадування не надсилається. Якщо візит починається раніше,
//    ніж настає час нагадування, клієнту вже не потрібно «нагадувати» — він
//    або в дорозі, або вже не прийде, а SMS за 5 хвилин до візиту дратує.
// 2. Збій провайдера фіксується в журналі, інакше «не дійшло» неможливо
//    відрізнити від «не надсилали».

import type { EmailSender } from '../../shared/email/ports';
import type { SmsSender } from './booking-confirmation-sms';
import { formatWhen } from './letter-fields';

/** Дозволені інтервали нагадування (годин до візиту). */
export const REMINDER_LEAD_HOURS = [12, 24, 48] as const;
export type ReminderLeadHours = (typeof REMINDER_LEAD_HOURS)[number];

/** 24 години — типовий інтервал: раніше клієнт ще не планує день, пізніше — вже пізно. */
export const DEFAULT_REMINDER_LEAD_HOURS: ReminderLeadHours = 24;

const HOUR_MS = 60 * 60 * 1000;

export const isReminderLeadHours = (value: number): value is ReminderLeadHours =>
  (REMINDER_LEAD_HOURS as readonly number[]).includes(value);

export type ReminderChannel = 'sms' | 'email';
export type ReminderDeliveryStatus = 'sent' | 'failed' | 'skipped';

/** Все, що нагадуванню треба знати про візит: без звернень до БД. */
export interface ReminderAppointment {
  readonly id: string;
  readonly clientId: string;
  readonly clientName: string;
  /** ISO-початок візиту. */
  readonly start: string;
  readonly locationName: string;
  readonly serviceName: string;
  /** Посилання на перенесення з листа; веде в кабінет, без автологіну. */
  readonly rescheduleUrl: string;
  readonly phone?: string;
  readonly email?: string;
}

/** Канали, які клієнт дозволив у своїх налаштуваннях. */
export interface ReminderPreferences {
  readonly sms: boolean;
  readonly email: boolean;
}

export interface ReminderPreferencesStore {
  get(clientId: string): Promise<ReminderPreferences>;
}

/** Один запис спроби доставки — основа трекінгу. */
export interface ReminderDelivery {
  readonly appointmentId: string;
  readonly channel: ReminderChannel;
  /** Куди саме пішло (телефон або адреса); порожньо, коли не було кому слати. */
  readonly recipient: string;
  readonly status: ReminderDeliveryStatus;
  readonly attempts: number;
  readonly at: string;
  readonly detail?: string;
}

export interface ReminderJournal {
  record(delivery: ReminderDelivery): Promise<void>;
}

export interface SendReminderDeps {
  readonly sms: SmsSender;
  readonly email: EmailSender;
  readonly preferences: ReminderPreferencesStore;
  readonly journal: ReminderJournal;
  /** Годинник для тестів; за замовчуванням — системний час. */
  readonly now?: () => Date;
}

export interface SendReminderInput {
  readonly appointment: ReminderAppointment;
  readonly leadHours?: number;
}

export type ReminderSkipReason = 'too-late' | 'opted-out' | 'no-contact';

export interface SendReminderResult {
  readonly fireAt: string;
  readonly sent: boolean;
  readonly reason?: ReminderSkipReason | 'delivered' | 'failed';
  readonly channels: Partial<Record<ReminderChannel, ReminderDeliveryStatus>>;
}

const failDetail = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

/** Коли спрацює нагадування: початок візиту мінус інтервал. */
export const reminderFireAt = (start: string, leadHours: number): string =>
  new Date(new Date(start).getTime() - leadHours * HOUR_MS).toISOString();

/** Текст SMS: коли, де, послуга — без HTML за визначенням каналу. */
export function reminderSmsText(appointment: ReminderAppointment, leadHours: number): string {
  return [
    `FADE: нагадування про візит за ${leadHours} год`,
    formatWhen(appointment.start),
    [appointment.locationName, appointment.serviceName].filter(Boolean).join(', '),
  ]
    .filter(Boolean)
    .join('\n');
}

export const reminderEmailSubject = (appointment: ReminderAppointment): string =>
  `Нагадування: ${appointment.serviceName} — ${formatWhen(appointment.start)}`;

/**
 * Текст листа з деталями візиту і посиланням на перенесення. HTML не рендеримо
 * тут: порт EmailSender робить текст першокласним, а розмітку листів у цьому
 * модулі збирає Liquid-шаблон, не use case.
 */
export function reminderEmailText(
  appointment: ReminderAppointment,
  leadHours: number
): string {
  return [
    `${appointment.clientName}, нагадуємо про візит за ${leadHours} год.`,
    `Коли: ${formatWhen(appointment.start)}`,
    `Де: ${appointment.locationName}`,
    `Послуга: ${appointment.serviceName}`,
    `Якщо плани змінилися — перенесіть візит: ${appointment.rescheduleUrl}`,
  ].join('\n');
}

interface DeliveryOutcome {
  readonly status: ReminderDeliveryStatus;
  readonly attempts: number;
  readonly detail?: string;
}

/**
 * Нагадування про візит: планує час, перевіряє згоду, доставляє каналами
 * незалежно один від одного і пише журнал на кожну спробу.
 *
 * Канали незалежні навмисно: збій SMS не повинен блокувати лист — у клієнта
 * може бути лише один з двох контактів.
 */
export class SendReminder {
  constructor(private readonly deps: SendReminderDeps) {}

  async execute(input: SendReminderInput): Promise<SendReminderResult> {
    const { appointment } = input;
    const leadHours = input.leadHours ?? DEFAULT_REMINDER_LEAD_HOURS;
    if (!isReminderLeadHours(leadHours)) {
      throw new Error(`Invalid reminder lead time: ${leadHours} (allowed: ${REMINDER_LEAD_HOURS.join(', ')})`);
    }
    const start = new Date(appointment.start);
    if (Number.isNaN(start.getTime())) {
      throw new Error(`Invalid appointment start: ${appointment.start}`);
    }

    const now = this.deps.now?.() ?? new Date();
    const fireAt = reminderFireAt(appointment.start, leadHours);
    if (new Date(fireAt).getTime() <= now.getTime()) {
      return { fireAt, sent: false, reason: 'too-late', channels: {} };
    }

    const preferences = await this.deps.preferences.get(appointment.clientId);
    const channels: Partial<Record<ReminderChannel, ReminderDeliveryStatus>> = {};
    const at = now.toISOString();

    if (preferences.sms && appointment.phone) {
      channels.sms = await this.deliver(appointment, 'sms', appointment.phone, at, () =>
        this.deps.sms.send({ to: appointment.phone as string, text: reminderSmsText(appointment, leadHours) })
      );
    } else {
      channels.sms = 'skipped';
      await this.recordSkip(appointment, 'sms', at, preferences.sms ? 'немає телефону' : 'канал вимкнено');
    }

    if (preferences.email && appointment.email) {
      channels.email = await this.deliver(appointment, 'email', appointment.email, at, () =>
        this.deps.email.send({
          to: appointment.email as string,
          subject: reminderEmailSubject(appointment),
          text: reminderEmailText(appointment, leadHours),
        })
      );
    } else {
      channels.email = 'skipped';
      await this.recordSkip(
        appointment,
        'email',
        at,
        preferences.email ? 'немає email' : 'канал вимкнено'
      );
    }

    return {
      fireAt,
      sent: delivered(channels),
      reason: outcomeReason(channels, preferences),
      channels,
    };
  }

  /**
   * Відмова і відсутній контакт теж лишають рядок: без нього адмінка бачить
   * порожнечу замість причини, і «не надіслали» не відрізнити від «не дійшло».
   */
  private async recordSkip(
    appointment: ReminderAppointment,
    channel: ReminderChannel,
    at: string,
    detail: string
  ): Promise<void> {
    await this.deps.journal.record({
      appointmentId: appointment.id,
      channel,
      recipient: '',
      status: 'skipped',
      attempts: 0,
      at,
      detail,
    });
  }

  /** Одна доставка з обмеженою кількістю спроб; кожен результат — у журнал. */
  private async deliver(
    appointment: ReminderAppointment,
    channel: ReminderChannel,
    recipient: string,
    at: string,
    send: () => Promise<void>
  ): Promise<ReminderDeliveryStatus> {
    const outcome = await this.attempt(send);
    const delivery: ReminderDelivery = {
      appointmentId: appointment.id,
      channel,
      recipient,
      status: outcome.status,
      attempts: outcome.attempts,
      at,
      ...(outcome.detail ? { detail: outcome.detail } : {}),
    };
    await this.deps.journal.record(delivery);
    return outcome.status;
  }

  private async attempt(send: () => Promise<void>): Promise<DeliveryOutcome> {
    try {
      await send();
      return { status: 'sent', attempts: 1 };
    } catch (error) {
      return {
        status: 'failed',
        attempts: 1,
        detail: failDetail(error),
      };
    }
  }
}

const delivered = (channels: Partial<Record<ReminderChannel, ReminderDeliveryStatus>>): boolean =>
  channels.sms === 'sent' || channels.email === 'sent';

/** Чому не дійшло: спершу збій провайдера, потім відмова, потім відсутній контакт. */
function outcomeReason(
  channels: Partial<Record<ReminderChannel, ReminderDeliveryStatus>>,
  preferences: ReminderPreferences
): NonNullable<SendReminderResult['reason']> {
  const statuses = [channels.sms, channels.email];
  if (statuses.includes('sent')) return 'delivered';
  if (statuses.includes('failed')) return 'failed';
  if (!preferences.sms && !preferences.email) return 'opted-out';
  return 'no-contact';
}
