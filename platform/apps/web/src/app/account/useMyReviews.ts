'use client';

import { useEffect, useState } from 'react';
import { getMyReviews, type MyReview } from '@/lib/api/reviews';

export type MyReviewsState = 'loading' | 'ready' | 'error';

/** Читає відгуки клієнта один раз на профіль; порожній список — це 'ready'. */
export function useMyReviews(clientId: string): { state: MyReviewsState; reviews: MyReview[] } {
  const [result, setResult] = useState<{ state: MyReviewsState; reviews: MyReview[] }>({
    state: 'loading',
    reviews: [],
  });

  useEffect(() => {
    let active = true;
    setResult((prev) => ({ ...prev, state: 'loading' }));
    getMyReviews(clientId)
      .then((reviews) => {
        if (active) setResult({ state: 'ready', reviews });
      })
      .catch(() => {
        if (active) setResult((prev) => ({ ...prev, state: 'error' }));
      });
    return () => {
      active = false;
    };
  }, [clientId]);

  return result;
}
