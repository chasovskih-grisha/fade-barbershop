import type { MyReview } from '@/lib/api/reviews';
import type { MyReviewsState } from './useMyReviews';

function ratingLabel(rating: number): string {
  return `Оцінка ${rating} з 5`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('uk-UA');
}

/** Розмітка «Моїх відгуків» без картки: її обгортає `MyReviewsSection`. */
export function MyReviewsBody({ state, reviews }: { state: MyReviewsState; reviews: MyReview[] }) {
  if (state === 'error') {
    return (
      <p role="alert" className="text-body-s text-danger">
        Не вдалося завантажити відгуки
      </p>
    );
  }
  if (state !== 'ready' || reviews.length === 0) return null;

  return (
    <>
      <h2 className="font-display text-display">Мої відгуки</h2>
      <ul className="flex flex-col gap-4">
        {reviews.map((review) => (
          <li key={review.id} className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-body">{review.appointmentServiceName ?? 'Візит'}</span>
              <span className="text-body-s text-fg-muted">{ratingLabel(review.rating)}</span>
            </div>
            <time className="text-body-s text-fg-muted" dateTime={review.submittedAt}>
              {formatDate(review.submittedAt)}
            </time>
            <p className="text-body-s">{review.text}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
