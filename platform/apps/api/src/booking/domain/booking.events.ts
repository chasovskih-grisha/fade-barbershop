// Доменні події контексту booking (T-2500b)
// Імена — `booking.*`; outbox-реле читає type + payload.

import { DomainEvent } from '../../locations/domain/location.events';

export interface BookingEventInput {
  bookingId: string;
  occurredAt?: Date;
  barberId?: string;
  locationId?: string;
  serviceId?: string | null;
  clientId?: string | null;
  reason?: string;
  amount?: number;
  currency?: string;
  finalPrice?: number;
}

/** База: payload формується з input без undefined-полів (exactOptional). */
abstract class BookingEvent extends DomainEvent {
  readonly payload: Record<string, string>;
  constructor(input: BookingEventInput, payload: Record<string, string>) {
    super({
      aggregateId: input.bookingId,
      occurredAt: input.occurredAt ?? new Date(),
    });
    this.payload = payload;
  }
}

// prettier-ignore
const baseFields = (i: BookingEventInput) => ({
  ...(i.bookingId === undefined ? {} : { bookingId: i.bookingId }),
  ...(i.barberId === undefined ? {} : { barberId: i.barberId }),
  ...(i.locationId === undefined ? {} : { locationId: i.locationId }),
  ...(i.serviceId === undefined ? {} : { serviceId: i.serviceId }),
  ...(i.clientId === undefined ? {} : { clientId: i.clientId ?? '' }),
  ...(i.reason === undefined ? {} : { reason: i.reason }),
});

/** BookingCreated — виникнення нової угоди. */
export class BookingCreated extends BookingEvent {
  readonly type = 'booking.created';
  // prettier-ignore
  constructor(input: BookingEventInput) {
    super(input, {
      bookingId: input.bookingId,
      barberId: input.barberId ?? '',
      locationId: input.locationId ?? '',
      serviceId: input.serviceId ?? '',
      clientId: input.clientId ?? '',
      occurredAt: input.occurredAt?.toISOString() ?? new Date().toISOString(),
    });
  }
}

/** BookingCancelled — візит скасовано. */
export class BookingCancelled extends BookingEvent {
  readonly type = 'booking.cancelled';
  // prettier-ignore
  constructor(input: BookingEventInput) {
    super(input, {
      ...baseFields(input),
      reason: input.reason ?? '',
      occurredAt: input.occurredAt?.toISOString() ?? new Date().toISOString(),
    } as Record<string, string>);
  }
}

/** BookingDeposited — до収 subordinated. */
export class BookingDeposited extends BookingEvent {
  readonly type = 'booking.deposited';
  // prettier-ignore
  constructor(input: BookingEventInput) {
    super(input, {
      ...baseFields(input),
      amount: input.amount !== undefined ? String(input.amount) : '',
      currency: input.currency ?? '',
      occurredAt: input.occurredAt?.toISOString() ?? new Date().toISOString(),
    } as Record<string, string>);
  }
}

/** BookingCompleted — візит завершено. */
export class BookingCompleted extends BookingEvent {
  readonly type = 'booking.completed';
  // prettier-ignore
  constructor(input: BookingEventInput) {
    super(input, {
      ...baseFields(input),
      finalPrice: input.finalPrice != null ? String(input.finalPrice) : '',
      occurredAt: input.occurredAt?.toISOString() ?? new Date().toISOString(),
    } as Record<string, string>);
  }
}

/** BookingCustomerAdded — клієнт доданий до угоди. */
export class BookingCustomerAdded extends BookingEvent {
  readonly type = 'booking.customer-added';
  constructor(input: BookingEventInput) {
    super(input, {
      bookingId: input.bookingId,
      barberId: input.barberId ?? '',
      locationId: input.locationId ?? '',
      serviceId: input.serviceId ?? '',
      clientId: input.clientId ?? '',
      occurredAt: input.occurredAt?.toISOString() ?? new Date().toISOString(),
    });
  }
}

/** BookingCustomerRemoved — клієнт видалено з угоди. */
export class BookingCustomerRemoved extends BookingEvent {
  readonly type = 'booking.customer-removed';
  constructor(input: BookingEventInput) {
    super(input, {
      bookingId: input.bookingId,
      barberId: input.barberId ?? '',
      locationId: input.locationId ?? '',
      serviceId: input.serviceId ?? '',
      clientId: input.clientId ?? '',
      occurredAt: input.occurredAt?.toISOString() ?? new Date().toISOString(),
    });
  }
}

/** BookingConfirmed — угода підтвердженна. */
export class BookingConfirmed extends BookingEvent {
  readonly type = 'booking.confirmed';
  constructor(input: BookingEventInput) {
    super(input, {
      bookingId: input.bookingId,
      barberId: input.barberId ?? '',
      locationId: input.locationId ?? '',
      serviceId: input.serviceId ?? '',
      clientId: input.clientId ?? '',
      occurredAt: input.occurredAt?.toISOString() ?? new Date().toISOString(),
    });
  }
}
