// Customers Domain — Aggregate Root + Entities + Value Objects + Events
// T-2500b DDD refactor

import { uuidv7 } from '@fade/domain-shared';
import { DomainEvent } from '../../locations/domain/location.events';

export type { DomainEvent } from '../../locations/domain/location.events';

export interface CustomerData {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  loyaltyId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/** Value object: full name (validated) */
export type CustomerName = {
  value: string;
  minLength: 2;
  maxLength: 50;
};

/** Value object: email (validated format) */
export type CustomerEmail = {
  value: string;
  hasAtSign: boolean;
};

/** Value object: phone (validated format) */
export type CustomerPhone = {
  value: string;
  isFormatted: boolean;
};

/** Domain event: customer created */
export class CustomerCreated extends DomainEvent {
  readonly type = 'customers.created';
  readonly payload: Record<string, unknown>;
  constructor(
    public customerId: string,
    public fullName: string,
    public email: string | null,
    public phone: string | null,
    public occurredAt: Date = new Date()
  ) {
    super({ aggregateId: customerId, occurredAt });
    this.payload = {
      customerId,
      fullName: fullName ?? '',
      email,
      phone,
      occurredAt: occurredAt.toISOString(),
    };
  }
}

/** Domain event: customer updated */
export class CustomerUpdated extends DomainEvent {
  readonly type = 'customers.updated';
  readonly payload: Record<string, unknown>;
  constructor(
    public customerId: string,
    public changes: { fullName?: string; email?: string; phone?: string },
    public occurredAt: Date = new Date()
  ) {
    super({ aggregateId: customerId, occurredAt });
    this.payload = {
      customerId,
      changes: {
        fullName: changes.fullName ?? '',
        email: changes.email ?? '',
        phone: changes.phone ?? '',
      },
      occurredAt: occurredAt.toISOString(),
    };
  }
}

/** Domain event: loyalty id assigned */
export class LoyaltyIdAssigned extends DomainEvent {
  readonly type = 'customers.loyalty-id-assigned';
  readonly payload: Record<string, unknown>;
  constructor(
    public customerId: string,
    public loyaltyId: string,
    public occurredAt: Date = new Date()
  ) {
    super({ aggregateId: customerId, occurredAt });
    this.payload = {
      customerId,
      loyaltyId,
      occurredAt: occurredAt.toISOString(),
    };
  }
}

/** Aggregate Root: Customer */
export class Customer {
  private events: DomainEvent[] = [];

  constructor(
    public id: string,
    public fullName: string,
    public email: string | null = null,
    public phone: string | null = null,
    public loyaltyId: string | null = null,
    public createdAt: Date = new Date()
  ) {
    this.id = id;
    this.fullName = fullName;
    this.email = email;
    this.phone = phone;
    this.loyaltyId = loyaltyId;
    this.createdAt = createdAt;
  }

  static create(params: { fullName: string; email?: string | null; phone?: string | null }): Customer {
    const customer = new Customer(
      uuidv7(),
      params.fullName,
      params.email,
      params.phone
    );
    customer.events.push(new CustomerCreated(
      customer.id,
      customer.fullName,
      customer.email,
      customer.phone
    ));
    return customer;
  }

  update(changes: { fullName?: string; email?: string; phone?: string }): void {
    if (changes.fullName !== undefined) this.fullName = changes.fullName;
    if (changes.email !== undefined) this.email = changes.email;
    if (changes.phone !== undefined) this.phone = changes.phone;
    this.events.push(new CustomerUpdated(this.id, changes));
  }

  assignLoyaltyId(loyaltyId: string): void {
    this.loyaltyId = loyaltyId;
    this.events.push(new LoyaltyIdAssigned(this.id, loyaltyId));
  }

  pullEvents(): DomainEvent[] {
    const events = [...this.events];
    this.events = [];
    return events;
  }

  getEventsPayload(): Record<string, any>[] {
    return this.pullEvents().map(e => e.payload);
  }
}
