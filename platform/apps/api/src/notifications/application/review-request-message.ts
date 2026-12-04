// T-5104: повідомлення запиту відгуку з прямими посиланнями. Чисті функції
// data → текст, щоб use case не знав про Liquid і не робив HTML руками.
import {
  renderReviewHtml,
  renderReviewSubject,
  renderReviewText,
  type PostVisitReviewData,
} from './post-visit-review-template';
import type { ReviewLinks } from './review-request-ports';

export interface ReviewMessageInput {
  readonly clientName: string | null;
  readonly serviceName: string | null;
  readonly barberName?: string | null;
  readonly links: ReviewLinks;
}

export interface ReviewMessage {
  readonly email: { subject: string; text: string; html: string };
  readonly sms: string;
}

function templateData(input: ReviewMessageInput): PostVisitReviewData {
  return {
    clientName: input.clientName ?? '',
    serviceName: input.serviceName ?? '',
    barberName: input.barberName ?? '',
    feedbackUrl: input.links.feedback,
    googleReviewUrl: input.links.google ?? '',
    yelpReviewUrl: input.links.yelp ?? '',
    facebookReviewUrl: input.links.facebook ?? '',
  };
}

/** SMS коротший за лист: лише приватний відгук і доступні майданчики. */
export function reviewSmsText(input: ReviewMessageInput): string {
  const { links } = input;
  const lines = ['FADE: дякуємо за візит!', `Приватний відгук: ${links.feedback}`];
  if (links.google) lines.push(`Google: ${links.google}`);
  if (links.yelp) lines.push(`Yelp: ${links.yelp}`);
  if (links.facebook) lines.push(`Facebook: ${links.facebook}`);
  return lines.join('\n');
}

export function buildReviewMessage(input: ReviewMessageInput): ReviewMessage {
  const data = templateData(input);
  return {
    email: {
      subject: renderReviewSubject(data),
      text: renderReviewText(data),
      html: renderReviewHtml(data),
    },
    sms: reviewSmsText(input),
  };
}
