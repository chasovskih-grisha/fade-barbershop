// API-клієнт флоу запису (T-041, екрани 0–5): публічні ендпоінти /booking/*
// через next-rewrites (ADR 0018). Підтвердження — POST /booking/bookings
// (ClientBookingsController): канал аналітики примусово 'web' на сервері,
// тривалість послуги резолвиться з каталогу — клієнт її не надсилає.
/* eslint-disable max-lines -- public booking API stays in one client module; split tracked in T-2500f */
import {
  depositHoldToPayment,
  isDepositHoldStatus,
  type DepositHoldStatus,
  type DepositPayment,
} from '@fade/contracts';
import type { ServiceDto, BarberDto, AvailableSlotDto } from './types';
import { ApiError, withRetry } from './booking-retry';
import type { ConfirmedBooking } from './deposit-types';
export type { DepositHoldStatus } from '@fade/contracts';

export type { ConfirmedBooking, DepositPayment } from './deposit-types';

async function failureDetail(res: Response): Promise<string | undefined> {
  try {
    const body = (await res.json()) as { blocks?: { message?: string }[] };
    const message = body.blocks?.find((block) => typeof block.message === 'string')?.message;
    return message?.trim() || undefined;
  } catch {
    return undefined;
  }
}

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) throw new ApiError(res.status, await failureDetail(res));
  return (await res.json()) as T;
}

/** Миттєва перевірка промокоду (DSC-WEB-01…03): текст помилки — з сервера. */
export interface PromoVerdict {
  code: string;
  valid: boolean;
  message: string;
}

export function validatePromoCode(
  code: string,
  clientId: string,
  serviceId?: string
): Promise<PromoVerdict> {
  return fetch('/discounts/validate-promo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, clientId, ...(serviceId ? { serviceId } : {}) }),
  }).then(json<PromoVerdict>);
}

export function listServices(locationId: string): Promise<ServiceDto[]> {
  return withRetry(() => fetch(`/booking/services/${locationId}`).then(json<ServiceDto[]>));
}

/** Крок 2 (T-4521): `serviceId` лишає барберів, що виконують обрану послугу. */
export function listBarbers(locationId: string, serviceId?: string): Promise<BarberDto[]> {
  const query = serviceId ? `?serviceId=${encodeURIComponent(serviceId)}` : '';
  return withRetry(() => fetch(`/booking/barbers/${locationId}${query}`).then(json<BarberDto[]>));
}

/** Вільні слоти на дату: barbers: [] — слот зайнятий (disabled у стрічці). */
export function listSlots(input: {
  locationId: string;
  date: string;
  serviceId: string;
  barberId?: string;
  /** T-4521c: parallel-пакет рахує сітку за `parallelDuration` послуги. */
  fulfillmentMode?: 'sequential' | 'parallel';
}): Promise<AvailableSlotDto[]> {
  // prettier-ignore
  return withRetry(() =>
    fetch('/booking/slots', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) }).then(json<AvailableSlotDto[]>)
  );
}

/** T-4619b: списання без ретраю; `requestKey` стабільний для спроби. */
export function payDeposit(bookingId: string, requestKey?: string): Promise<DepositPayment> {
  return fetch(`/payment/bookings/${bookingId}/deposit`, {
    method: 'POST',
    ...(requestKey ? { headers: { 'Idempotency-Key': requestKey } } : {}),
  }).then(json<DepositPayment>);
}

export function getDepositStatus(
  bookingId: string,
  resumeToken?: string
): Promise<DepositHoldStatus> {
  return fetch(`/payment/bookings/${bookingId}/deposit`, {
    cache: 'no-store',
    ...(resumeToken ? { headers: { 'x-deposit-resume-token': resumeToken } } : {}),
  }).then((response) => {
    if (!response.ok) throw new Error(`API error ${response.status}`);
    return response.json() as Promise<DepositHoldStatus>;
  });
}

/** Лише читання: звіряє невідомий результат без повторної мутації. */
export async function fetchDepositStatus(
  bookingId: string,
  resumeToken?: string
): Promise<DepositPayment> {
  const status = await getDepositStatus(bookingId, resumeToken);
  if (!isDepositHoldStatus(status)) throw new Error('Invalid deposit status response');
  return depositHoldToPayment(bookingId, status);
}

/** Екран 5 (T-041): підтвердження — той самий use case, що й адмінка. */
export function confirmBooking(input: {
  locationId: string;
  serviceId: string;
  date: string;
  start: string;
  end: string;
  barberId?: string;
  fulfillmentMode?: 'sequential' | 'parallel';
  clientId?: string;
  comment?: string;
  haircutReferenceId?: string;
  promoCode?: string;
}): Promise<ConfirmedBooking> {
  // prettier-ignore
  const body = {
    ...input,
    reference: {
      ...(input.comment ? { appointmentComment: input.comment } : {}),
      ...(input.haircutReferenceId ? { haircutReferenceId: input.haircutReferenceId } : {}),
    },
  };
  // T-053g: створення запису не повторюємо — без ключа ідемпотентності
  // повтор ризикує подвоїти запис.
  return fetch('/booking/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).then(json<ConfirmedBooking>);
}
