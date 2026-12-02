// Доменні події контексту barbers (T-2500b)
// Імена — `barbers.*`; outbox-реле читає type + payload.

import { DomainEvent } from '../../locations/domain/location.events';

export interface BarberEventInput {
  barberId: string;
  fullName?: string;
  specialty?: string;
  isActive?: boolean;
  reason?: string;
  occurredAt?: Date;
}

/** База: payload формується з input без undefined-полів (exactOptional). */
abstract class BarberEvent extends DomainEvent {
  readonly payload: Record<string, string>;
  constructor(input: BarberEventInput, payload: Record<string, string>) {
    super({
      aggregateId: input.barberId,
      occurredAt: input.occurredAt ?? new Date(),
    });
    this.payload = payload;
  }
}

// prettier-ignore
const barberBaseFields = (i: BarberEventInput) => ({
  ...(i.barberId === undefined ? {} : { barberId: i.barberId }),
  ...(i.fullName === undefined ? {} : { fullName: i.fullName }),
  ...(i.specialty === undefined ? {} : { specialty: i.specialty }),
  ...(i.isActive === undefined ? {} : { isActive: String(i.isActive) }),
  ...(i.reason === undefined ? {} : { reason: i.reason }),
});

/** BarberCreated — барбер створено. */
export class BarberCreated extends BarberEvent {
  readonly type = 'barbers.created';
  // prettier-ignore
  constructor(input: BarberEventInput) {
    super(input, {
      ...barberBaseFields(input),
      occurredAt: input.occurredAt?.toISOString() ?? new Date().toISOString(),
    });
  }
}

/** BarberUpdated — барбер оновлено. */
export class BarberUpdated extends BarberEvent {
  readonly type = 'barbers.updated';
  // prettier-ignore
  constructor(input: BarberEventInput) {
    super(input, {
      ...barberBaseFields(input),
      occurredAt: input.occurredAt?.toISOString() ?? new Date().toISOString(),
    });
  }
}

/** BarberActivated — барбер активовано. */
export class BarberActivated extends BarberEvent {
  readonly type = 'barbers.activated';
  // prettier-ignore
  constructor(input: BarberEventInput) {
    super(input, {
      ...barberBaseFields(input),
      occurredAt: input.occurredAt?.toISOString() ?? new Date().toISOString(),
    });
  }
}

/** BarberDeactivated — барбер деактивовано. */
export class BarberDeactivated extends BarberEvent {
  readonly type = 'barbers.deactivated';
  // prettier-ignore
  constructor(input: BarberEventInput) {
    super(input, {
      ...barberBaseFields(input),
      occurredAt: input.occurredAt?.toISOString() ?? new Date().toISOString(),
    });
  }
}
