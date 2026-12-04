// T-5104: запис журналу запиту відгуку. Виділено з use case за LOC-гейтом
// (ADR 0019); контракт статусів лишається в review-request-ports.
import type { NotificationEvent } from './send-booking-confirmation';
import type {
  ReviewRequestChannel,
  ReviewRequestJournal,
  ReviewRequestStatus,
} from './review-request-ports';

export interface ReviewRecordInput {
  event: NotificationEvent;
  appointmentId: string;
  clientId: string;
  channel: ReviewRequestChannel;
  recipient: string;
  status: ReviewRequestStatus;
  at: string;
  detail?: string;
}

export const reviewFailDetail = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

export async function recordReviewRequest(
  journal: ReviewRequestJournal,
  input: ReviewRecordInput
): Promise<void> {
  const { event, ...rest } = input;
  await journal.record({ eventId: event.id, ...rest });
}
