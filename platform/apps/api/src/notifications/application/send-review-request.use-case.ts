// T-5104: споживач відкладеного запиту відгуку. Релеї доставляє подію
// `notification.review-request.due` через 24 год після візиту; тут вирішуємо,
// чи можна писати (opt-out) і чи є контакт, а доставку й журнал статусу
// делегуємо review-request-delivery. Повторна доставка не дублює запит.
import type { HandleOutcome, NotificationEvent } from './send-booking-confirmation';
import {
  REVIEW_REQUEST_DUE_EVENT_TYPE,
  type ReviewRequestChannel,
  type ReviewRequestDuePayload,
  type SendReviewRequestDeps,
} from './review-request-ports';
import { recordReviewRequest } from './review-request-record';
import { deliverReviewRequest, resolveReviewTarget } from './review-request-delivery';

interface EventBase {
  event: NotificationEvent;
  appointmentId: string;
  clientId: string;
  at: string;
}

export class SendReviewRequest {
  constructor(private readonly deps: SendReviewRequestDeps) {}

  async handleOne(event: NotificationEvent): Promise<HandleOutcome> {
    if (event.type !== REVIEW_REQUEST_DUE_EVENT_TYPE) return { handled: false, reason: 'ignored' };
    if (await this.deps.journal.alreadyHandled(event.id))
      return { handled: false, reason: 'duplicate' };

    const payload = (event.payload ?? {}) as ReviewRequestDuePayload;
    const base: EventBase = {
      event,
      appointmentId: payload.appointmentId ?? event.aggregateId,
      clientId: '',
      at: (this.deps.now?.() ?? new Date()).toISOString(),
    };
    base.clientId = (await this.deps.clients.findClientIdByAppointmentId(base.appointmentId)) ?? '';

    if (await this.optedOut(base.clientId))
      return this.skip(base, 'клієнт відмовився від запитів відгуку');
    const target = await resolveReviewTarget(this.deps.clients, base.appointmentId);
    if (!target.recipient) return this.skip(base, 'немає контактів', target.channel);
    return deliverReviewRequest(this.deps, { ...base, payload, target });
  }

  private async optedOut(clientId: string): Promise<boolean> {
    if (!clientId) return false;
    const preferences = await this.deps.preferences.get(clientId);
    return !preferences.reviewRequests;
  }

  private async skip(
    base: EventBase,
    detail: string,
    channel: ReviewRequestChannel = 'email'
  ): Promise<HandleOutcome> {
    const { event, appointmentId, clientId, at } = base;
    await recordReviewRequest(this.deps.journal, {
      event,
      appointmentId,
      clientId,
      channel,
      recipient: '',
      status: 'skipped',
      at,
      detail,
    });
    return { handled: true, reason: 'skipped' };
  }
}
