/**
 * Буфер pre-launch аналітики (T-4597).
 *
 * У фазі `pre` події не мають іти в GA4/Amplitude (трафік ще не публічний),
 * тому `trackEvent` складає їх у localStorage. Після переходу в `live`
 * `AnalyticsTracker` віддає накопичене у `/_analytics` одним POST-ом.
 * Буфер обмежений, щоб localStorage не ріс безкінечно.
 */

const BUFFER_KEY = 'fade_analytics_buffer';
const ENDPOINT = '/_analytics';
export const MAX_BUFFERED_EVENTS = 100;

export type BufferedAnalyticsEvent = {
  event: string;
  params: Record<string, unknown>;
  at: number;
};

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function getBufferedAnalyticsEvents(): BufferedAnalyticsEvent[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(BUFFER_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BufferedAnalyticsEvent[]) : [];
  } catch {
    return [];
  }
}

function writeBuffer(events: BufferedAnalyticsEvent[]): void {
  if (!isBrowser()) return;
  try {
    if (events.length === 0) window.localStorage.removeItem(BUFFER_KEY);
    else window.localStorage.setItem(BUFFER_KEY, JSON.stringify(events));
  } catch {
    // ignore storage errors (private mode, quota)
  }
}

/** Додає подію до буфера, тримаючи лише останні MAX_BUFFERED_EVENTS. */
export function bufferPreLaunchEvent(
  event: string,
  params: Record<string, unknown> = {}
): void {
  if (!isBrowser()) return;
  const next = [...getBufferedAnalyticsEvents(), { event, params, at: Date.now() }];
  writeBuffer(next.slice(-MAX_BUFFERED_EVENTS));
}

export function clearBufferedAnalyticsEvents(): void {
  writeBuffer([]);
}

/**
 * Віддає буфер на `/_analytics`. Повертає кількість надісланих подій.
 * Невдача мережі лишає буфер на місці — наступний захід повторить спробу.
 */
export async function flushPreLaunchAnalytics(
  fetchImpl?: typeof fetch
): Promise<number> {
  const events = getBufferedAnalyticsEvents();
  if (events.length === 0) return 0;

  const doFetch = fetchImpl ?? globalThis.fetch?.bind(globalThis);
  if (!doFetch) return 0;

  try {
    const res = await doFetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ events }),
      keepalive: true,
    });
    if (!res.ok) return 0;
  } catch {
    return 0;
  }

  clearBufferedAnalyticsEvents();
  return events.length;
}
