'use client';

import { Card } from '@fade/ui';
import { MyReviewsBody } from './MyReviewsBody';
import { useMyReviews } from './useMyReviews';

/** «Мої відгуки» у кабінеті (T-151): тільки реальні відгуки, без заглушки. */
export function MyReviewsSection({ clientId }: { clientId: string }) {
  const { state, reviews } = useMyReviews(clientId);
  const body = <MyReviewsBody state={state} reviews={reviews} />;

  if (state === 'error') return body;
  if (state !== 'ready' || reviews.length === 0) return null;
  return <Card className="flex flex-col gap-4 p-6">{body}</Card>;
}
