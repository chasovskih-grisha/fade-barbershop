// T-5104: доставка запиту відгуку — вибір каналу, рендер повідомлення й
// журнал статусу. Виділено з use case за LOC/складністю (ADR 0019).
import type { HandleOutcome, NotificationEvent } from './send-booking-confirmation';
import type {
  ReviewRequestChannel,
  ReviewRequestDuePayload,
  SendReviewRequestDeps,
} from './review-request-ports';
import { buildReviewMessage } from './review-request-message';
import { recordReviewRequest, reviewFailDetail } from './review-request-record';

export interface ReviewTarget {
  channel: ReviewRequestChannel;
  recipient: string;
  email: string | null;
}

export interface DeliveryInput {
  event: NotificationEvent;
  appointmentId: string;
  clientId: string;
  at: string;
  payload: ReviewRequestDuePayload;
  target: ReviewTarget;
}

export async function resolveReviewTarget(
  clients: SendReviewRequestDeps['clients'],
  appointmentId: string
): Promise<ReviewTarget> {
  const [email, phone] = await Promise.all([
    clients.findEmailByAppointmentId(appointmentId),
    clients.findPhoneByAppointmentId(appointmentId),
  ]);
  return { channel: email ? 'email' : 'sms', recipient: email ?? phone ?? '', email };
}

export async function deliverReviewRequest(
  deps: SendReviewRequestDeps,
  input: DeliveryInput
): Promise<HandleOutcome> {
  const { event, appointmentId, clientId, at, payload, target } = input;
  const clientName = await deps.clients.findNameByAppointmentId(appointmentId);
  const serviceName =
    payload.serviceId && deps.services ? await deps.services.findName(payload.serviceId) : null;
  const links = await deps.links.linksFor({
    appointmentId,
    ...(payload.locationId ? { locationId: payload.locationId } : {}),
  });
  const message = buildReviewMessage({ clientName, serviceName, links });
  try {
    if (target.email) await deps.email.send({ to: target.email, ...message.email });
    else await deps.sms.send({ to: target.recipient, text: message.sms });
  } catch (error) {
    await recordReviewRequest(deps.journal, {
      event,
      appointmentId,
      clientId,
      channel: target.channel,
      recipient: target.recipient,
      status: 'failed',
      at,
      detail: reviewFailDetail(error),
    });
    throw error;
  }
  await recordReviewRequest(deps.journal, {
    event,
    appointmentId,
    clientId,
    channel: target.channel,
    recipient: target.recipient,
    status: 'pending',
    at,
  });
  return { handled: true, reason: 'sent', recipient: target.recipient };
}
