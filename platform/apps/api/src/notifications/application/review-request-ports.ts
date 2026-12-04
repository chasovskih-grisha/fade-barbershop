// T-5104: автоматичний запит відгуку після візиту. Подія релею (за 24 год
// після візиту) → запит у канал клієнта з прямими посиланнями на майданчики.
// Порти тримають use case без Nest/Prisma: хто саме надсилає й де лежать
// посилання локації — інфраструктура, а не бізнес-правило.
import type { ClientContacts, ServiceCatalog } from './booking-confirmation-ports';
import type { EmailSender } from '../../shared/email/ports';
import type { SmsSender } from './booking-confirmation-sms';

/** Подія, яку релей доставляє після завершення візиту (24 год потому). */
export const REVIEW_REQUEST_DUE_EVENT_TYPE = 'notification.review-request.due';

/** Затримка запиту: емоції вляглися, але візит ще свіжий у пам'яті. */
export const REVIEW_REQUEST_DELAY_HOURS = 24;

const HOUR_MS = 60 * 60 * 1000;

/** Час спрацювання запиту = завершення візиту + 24 год. */
export const reviewRequestFireAt = (completedAt: string): string =>
  new Date(new Date(completedAt).getTime() + REVIEW_REQUEST_DELAY_HOURS * HOUR_MS).toISOString();

/** Payload відкладеного запиту: візит і час, коли запит має настати. */
export interface ReviewRequestDuePayload {
  appointmentId: string;
  fireAt: string;
  completedAt?: string;
  locationId?: string;
  serviceId?: string;
  barberId?: string;
}

/** Прямі посилання на майданчики; null — локація не має профілю там. */
export interface ReviewLinks {
  readonly feedback: string;
  readonly google: string | null;
  readonly yelp: string | null;
  readonly facebook: string | null;
}

export interface ReviewLinkProvider {
  linksFor(input: { appointmentId: string; locationId?: string }): Promise<ReviewLinks>;
}

export interface ReviewPreferences {
  readonly reviewRequests: boolean;
}

export interface ReviewPreferencesStore {
  get(clientId: string): Promise<ReviewPreferences>;
}

/**
 * Статус запиту: pending — надіслано, чекаємо відгук; posted — клієнт написав
 * відгук; failed — доставка не вдалась; skipped — канал вимкнено/нема контакту.
 */
export type ReviewRequestStatus = 'pending' | 'posted' | 'failed' | 'skipped';
export type ReviewRequestChannel = 'email' | 'sms';

export interface ReviewRequestRecord {
  eventId: string;
  appointmentId: string;
  clientId: string;
  channel: ReviewRequestChannel;
  recipient: string;
  status: ReviewRequestStatus;
  at: string;
  detail?: string;
}

export interface ReviewRequestJournal {
  /** true — запит уже прийнято (pending/posted), повторно не надсилаємо. */
  alreadyHandled(eventId: string): Promise<boolean>;
  record(entry: ReviewRequestRecord): Promise<void>;
}

export interface SendReviewRequestDeps {
  email: EmailSender;
  sms: SmsSender;
  links: ReviewLinkProvider;
  preferences: ReviewPreferencesStore;
  journal: ReviewRequestJournal;
  clients: ClientContacts;
  services?: ServiceCatalog;
  /** Годинник для тестів; за замовчуванням — системний час. */
  now?: () => Date;
}
