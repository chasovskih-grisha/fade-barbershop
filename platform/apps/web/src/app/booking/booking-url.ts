// URL-стан флоу запису (T-4617c): крок і вибір живуть у query-рядку,
// щоб перезавантаження сторінки повертало ту саму точку воронки.

import { STEPS } from './useBookingFlow';

/** Крок флоу в URL — 1-based, як його бачить людина. */
export const RESUME_PARAM = 'step';

export type BookingUrlState = {
  step?: number | undefined;
  location?: string | undefined;
  service?: string | undefined;
  barber?: string | undefined;
};

const MAX_STEP = STEPS.length;

/** Читає номер кроку з query-рядка. Сміття й вихід за межі ігноруються. */
export function readResumeStep(search: string): number | undefined {
  const raw = new URLSearchParams(search).get(RESUME_PARAM);
  if (!raw) return undefined;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > MAX_STEP) return undefined;
  return parsed - 1;
}

function clean(value: string | undefined | null): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

/**
 * Будує query-рядок для поточного стану флоу. Порожні поля не потрапляють
 * в URL, щоб посилання лишалося коротким і читабельним.
 */
export function buildBookingSearch(state: BookingUrlState): string {
  const params = new URLSearchParams();
  if (typeof state.step === 'number' && state.step > 0 && state.step < MAX_STEP) {
    params.set(RESUME_PARAM, String(state.step + 1));
  }
  const location = clean(state.location);
  const service = clean(state.service);
  const barber = clean(state.barber);
  if (location) params.set('location', location);
  if (service) params.set('service', service);
  if (barber) params.set('barber', barber);
  const query = params.toString();
  return query ? `?${query}` : '';
}

/**
 * Оновлює адресу без навігації: replaceState не додає записів в історію
 * і не тригерить перемонтування сторінки.
 */
export function syncBookingUrl(state: BookingUrlState): void {
  if (typeof window === 'undefined') return;
  const next = `${window.location.pathname}${buildBookingSearch(state)}`;
  const current = `${window.location.pathname}${window.location.search}`;
  if (next === current) return;
  globalThis.history.replaceState(globalThis.history.state, '', next);
}
