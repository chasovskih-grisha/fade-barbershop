/** T-053g: політика повторів для читань флоу запису. */
export const RETRY_ATTEMPTS = 3;

const RETRYABLE_STATUSES = new Set([408, 425, 429, 500, 502, 503, 504]);
const MAX_DELAY_MS = 8000;

export class ApiError extends Error {
  constructor(readonly status: number, detail?: string) {
    super(detail?.trim() || `API error ${status}`);
    this.name = 'ApiError';
  }
}

/** Повтор має сенс лише для збоїв, що минають самі: мережа, 5xx, 429/408. */
export function isRetryable(error: unknown): boolean {
  if (error instanceof ApiError) return RETRYABLE_STATUSES.has(error.status);
  return error instanceof TypeError;
}

export function retryDelayMs(attempt: number): number {
  return Math.min(2 ** attempt * 1000, MAX_DELAY_MS);
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** `request` — саме виклик, а не проміс: інакше повтор лише перечитує ту саму відмову. */
export async function withRetry<T>(
  request: () => Promise<T>,
  sleep: (ms: number) => Promise<void> = wait
): Promise<T> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await request();
    } catch (error) {
      if (attempt >= RETRY_ATTEMPTS || !isRetryable(error)) throw error;
      await sleep(retryDelayMs(attempt));
    }
  }
}
