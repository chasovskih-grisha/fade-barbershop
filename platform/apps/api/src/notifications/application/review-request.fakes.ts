// T-5104: спільні дублі для spec-файлів запиту відгуку (не тест: без .spec).
import type { NotificationEvent } from './send-booking-confirmation';
import type { EmailSender, SmsSender } from '../../shared/email/ports';
import type { ClientContacts, ServiceCatalog } from './booking-confirmation-ports';
import {
  REVIEW_REQUEST_DUE_EVENT_TYPE,
  type ReviewRequestDuePayload,
} from './review-request-ports';

export const REVIEW_LINKS = {
  feedback: 'https://fade.ua/feedback/apt-1',
  google: 'https://g.page/r/fade',
  yelp: 'https://yelp.com/biz/fade',
  facebook: 'https://facebook.com/fade/reviews',
};

export const makeReviewEvent = (overrides: Partial<NotificationEvent> = {}): NotificationEvent => ({
  id: 'evt-review-1',
  type: REVIEW_REQUEST_DUE_EVENT_TYPE,
  aggregateId: 'apt-1',
  payload: {
    appointmentId: 'apt-1',
    fireAt: '2026-10-03T10:00:00.000Z',
    completedAt: '2026-10-02T10:00:00.000Z',
    locationId: 'loc-1',
    serviceId: 'svc-1',
  } satisfies ReviewRequestDuePayload,
  ...overrides,
});

export const makeReviewDeps = (options: { emailFail?: boolean } = {}) => {
  const email = {
    send: jest.fn(async () => {
      if (options.emailFail) throw new Error('smtp down');
    }),
  } as unknown as EmailSender;
  const sms = { send: jest.fn(async () => undefined) } as unknown as SmsSender;
  return {
    email,
    sms,
    links: { linksFor: jest.fn().mockResolvedValue(REVIEW_LINKS) },
    preferences: { get: jest.fn().mockResolvedValue({ reviewRequests: true }) },
    journal: {
      alreadyHandled: jest.fn().mockResolvedValue(false),
      record: jest.fn(async () => undefined),
    },
    clients: {
      findClientIdByAppointmentId: jest.fn().mockResolvedValue('client-1'),
      findEmailByAppointmentId: jest.fn().mockResolvedValue('olena@example.com'),
      findPhoneByAppointmentId: jest.fn().mockResolvedValue('+380501112233'),
      findNameByAppointmentId: jest.fn().mockResolvedValue('Олена'),
    } as unknown as ClientContacts,
    services: { findName: jest.fn().mockResolvedValue('Стрижка') } as unknown as ServiceCatalog,
    now: () => new Date('2026-10-03T09:00:00.000Z'),
  };
};
