import { apiBase } from './api-base';

export interface MyReview {
  id: string;
  appointmentId: string;
  rating: number;
  text: string;
  photosCount: number;
  submittedAt: string;
  appointmentBarberId?: string;
  appointmentServiceName?: string;
  editable: boolean;
}

/** «Мої відгуки» клієнта (T-151): GET /feedback-surfaces/my-reviews. */
export async function getMyReviews(clientId: string): Promise<MyReview[]> {
  const query = new URLSearchParams({ clientId });
  const res = await fetch(`${apiBase()}/feedback-surfaces/my-reviews?${query}`, {
    credentials: 'include',
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`API ${res.status}`);
  const body = (await res.json()) as { data?: { submissions?: MyReview[] } };
  return body.data?.submissions ?? [];
}
