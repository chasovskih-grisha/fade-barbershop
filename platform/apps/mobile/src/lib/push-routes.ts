// T-4428: маршрут push-сповіщення. Сервер формує `data.route`
// (`booking` | `payment` | `review` | `chat`), застосунок перекладає ключ у
// екран. Невідомий або застарілий ключ веде на головний екран, а не в
// порожній перехід — стара версія застосунку не має падати на новому пуші.
import { homeHref } from './routes';

export type PushRouteKey = 'booking' | 'payment' | 'review' | 'chat';

export interface PushRouteData {
  route?: unknown;
  appointmentId?: unknown;
}

const VISITS = '/(client)/account/appointments';
const FEEDBACK = '/(client)/feedbacks';

function visitTarget(): string {
  return VISITS;
}

function chatTarget(appointmentId: unknown): string {
  if (typeof appointmentId !== 'string' || appointmentId.length === 0) return homeHref();
  return `/(client)/appointment/${encodeURIComponent(appointmentId)}/chat`;
}

const TARGETS: Record<PushRouteKey, (data: PushRouteData) => string> = {
  booking: visitTarget,
  payment: visitTarget,
  review: () => FEEDBACK,
  chat: (data) => chatTarget(data.appointmentId),
};

function isRouteKey(value: unknown): value is PushRouteKey {
  return typeof value === 'string' && Object.hasOwn(TARGETS, value);
}

/** Екран для пушу; невідомий маршрут — головний екран. */
export function pushTarget(data: PushRouteData | null | undefined): string {
  if (!data || !isRouteKey(data.route)) return homeHref();
  return TARGETS[data.route](data);
}
