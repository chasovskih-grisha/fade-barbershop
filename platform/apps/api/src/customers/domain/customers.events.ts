// Доменні події контексту customers (T-2500b)
// Імена — `customers.*`; outbox-реле читає type + payload.

import { DomainEvent } from '../../locations/domain/location.events';

export interface CustomerEventInput {
  customerId: string;
  fullName?: string;
  email?: string;
  phone?: string;
  loyaltyId?: string;
  reason?: string;
  occurredAt?: Date;
}

/** База: payload формується з input без undefined-полів (exactOptional). */
abstract class CustomerEvent extends DomainEvent {
  readonly payload: Record<string, string>;
  constructor(input: CustomerEventInput, payload: Record<string, string>) {
    super({
      aggregateId: input.customerId,
      occurredAt: input.occurredAt ?? new Date(),
    });
    this.payload = payload;
  }
}

// prettier-ignore
const customerBaseFields = (i: CustomerEventInput) => ({
  ...(i.customerId === undefined ? {} : { customerId: i.customerId }),
  ...(i.fullName === undefined ? {} : { fullName: i.fullName }),
  ...(i.email === undefined ? {} : { email: i.email }),
  ...(i.phone === undefined ? {} : { phone: i.phone }),
  ...(i.loyaltyId === undefined ? {} : { loyaltyId: i.loyaltyId }),
  ...(i.reason === undefined ? {} : { reason: i.reason }),
});

/** CustomerCreated — клієнт створено. */
export class CustomerCreated extends CustomerEvent {
  readonly type = 'customers.created';
  // prettier-ignore
  constructor(input: CustomerEventInput) {
    super(input, {
      customerId: input.customerId,
      fullName: input.fullName ?? '',
      email: input.email ?? '',
      phone: input.phone ?? '',
      loyaltyId: input.loyaltyId ?? '',
      occurredAt: input.occurredAt?.toISOString() ?? new Date().toISOString(),
    });
  }
}

/** CustomerUpdated — клієнт оновлено. */
export class CustomerUpdated extends CustomerEvent {
  readonly type = 'customers.updated';
  // prettier-ignore
  constructor(input: CustomerEventInput) {
    super(input, {
      ...customerBaseFields(input),
      occurredAt: input.occurredAt?.toISOString() ?? new Date().toISOString(),
    });
  }
}

/** LoyaltyIdAssigned — loyalty id призначено клієнту. */
export class LoyaltyIdAssigned extends CustomerEvent {
  readonly type = 'customers.loyalty-id-assigned';
  // prettier-ignore
  constructor(input: CustomerEventInput) {
    super(input, {
      ...customerBaseFields(input),
      loyaltyId: input.loyaltyId ?? '',
      occurredAt: input.occurredAt?.toISOString() ?? new Date().toISOString(),
    });
  }
}
