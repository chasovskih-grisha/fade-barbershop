// Booking Domain — Aggregate Root + Events
// T-2500b DDD refactor — extracted from booking.ts for clean DDD separation

import { uuidv7 } from '@fade/domain-shared';

export type { BookingRepository } from './booking-repository';

export type { AppliedDiscount } from '../../discounts/domain/price-breakdown';

/** Domain events for the Booking context (type: `booking.*`) */
export type {
  BookingCreated,
  BookingCancelled,
  BookingDeposited,
  BookingCompleted,
  BookingCustomerAdded,
  BookingCustomerRemoved,
  BookingConfirmed,
} from './booking.events';

/** Value object: money amount with currency */
export type Money = {
  amount: number;
  currency: string;
};

/** Value object: booking time range */
export type TimeRange = {
  start: Date;
  end: Date;
};

/** Value object: calculated final price */
export type CalculatedPrice = {
  agreedPrice: number;
  discountAmount: number;
  finalPrice: number;
};

/** Domain event: booking created */
export class BookingCreated {
  readonly type = 'booking.created';
  readonly payload: Record<string, unknown>;
  constructor(
    public bookingId: string,
    public barberId: string,
    public locationId: string,
    public serviceId: string | null = null,
    public agreedPrice: number = 0,
    public clientId: string = '',
    occurredAt: Date = new Date()
  ) {
    this.payload = {
      bookingId,
      barberId,
      locationId,
      serviceId,
      agreedPrice,
      clientId,
      occurredAt: occurredAt.toISOString(),
    };
  }
}

/** Domain event: booking cancelled */
export class BookingCancelled {
  readonly type = 'booking.cancelled';
  readonly payload: Record<string, unknown>;
  constructor(
    public bookingId: string,
    public cancellationReason: string,
    occurredAt: Date = new Date()
  ) {
    this.payload = {
      bookingId,
      cancellationReason,
      occurredAt: occurredAt.toISOString(),
    };
  }
}

/** Domain event: deposit added to booking */
export class BookingDeposited {
  readonly type = 'booking.deposited';
  readonly payload: Record<string, unknown>;
  constructor(
    public bookingId: string,
    public amount: number,
    public currency: string,
    occurredAt: Date = new Date()
  ) {
    this.payload = {
      bookingId,
      amount,
      currency,
      occurredAt: occurredAt.toISOString(),
    };
  }
}

/** Domain event: booking completed */
export class BookingCompleted {
  readonly type = 'booking.completed';
  readonly payload: Record<string, unknown>;
  constructor(
    public bookingId: string,
    public finalPrice: number,
    occurredAt: Date = new Date()
  ) {
    this.payload = {
      bookingId,
      finalPrice,
      occurredAt: occurredAt.toISOString(),
    };
  }
}

/** Domain event: booking confirmed */
export class BookingConfirmed {
  readonly type = 'booking.confirmed';
  readonly payload: Record<string, unknown>;
  constructor(
    public bookingId: string,
    occurredAt: Date = new Date()
  ) {
    this.payload = {
      bookingId,
      occurredAt: occurredAt.toISOString(),
    };
  }
}

/** Domain event: customer added to booking */
export class BookingCustomerAdded {
  readonly type = 'booking.customer-added';
  readonly payload: Record<string, unknown>;
  constructor(
    public bookingId: string,
    public clientId: string,
    occurredAt: Date = new Date()
  ) {
    this.payload = {
      bookingId,
      clientId,
      occurredAt: occurredAt.toISOString(),
    };
  }
}

/** Domain event: customer removed from booking */
export class BookingCustomerRemoved {
  readonly type = 'booking.customer-removed';
  readonly payload: Record<string, unknown>;
  constructor(
    public bookingId: string,
    public clientId: string,
    occurredAt: Date = new Date()
  ) {
    this.payload = {
      bookingId,
      clientId,
      occurredAt: occurredAt.toISOString(),
    };
  }
}

/** Aggregate Root: Booking */
export class Booking {
  private events: { type: string; payload: Record<string, unknown> }[] = [];

  constructor(
    public id: string,
    public barberId: string,
    public locationId: string,
    public serviceId: string | null = null,
    public agreedPrice: number | null = null,
    public clientId: string | null = null,
    public status: 'pending' | 'confirmed' | 'cancelled' | 'completed' = 'pending',
    createdAt: Date = new Date(),
    version: number = 0
  ) {}

  /** Factory: create a new booking */
  static create(params: {
    barberId: string;
    locationId: string;
    serviceId?: string | null;
    agreedPrice?: number | null;
    clientId?: string | null;
  }): Booking {
    const booking = new Booking(
      uuidv7(),
      params.barberId,
      params.locationId,
      params.serviceId,
      params.agreedPrice,
      params.clientId
    );
    booking.emit(new BookingCreated(
      booking.id,
      booking.barberId,
      booking.locationId,
      booking.serviceId,
      booking.agreedPrice ?? 0,
      booking.clientId ?? ''
    ));
    return booking;
  }

  /** Reconstitute from persisted data */
  static reconstitute(data: {
    id: string;
    barberId: string;
    locationId: string;
    serviceId?: string | null;
    agreedPrice?: number | null;
    clientId?: string | null;
    status?: 'pending' | 'confirmed' | 'cancelled' | 'completed';
    createdAt?: Date;
    version?: number;
  }): Booking {
    const booking = new Booking(
      data.id,
      data.barberId,
      data.locationId,
      data.serviceId,
      data.agreedPrice,
      data.clientId,
      data.status ?? 'pending',
      data.createdAt ?? new Date(),
      data.version ?? 0
    );
    return booking;
  }

  /** Get final price with discounts applied */
  getFinalPrice(discounts: AppliedDiscount[] = []): number {
    if (this.agreedPrice == null) return 0;
    const discountAmount = discounts
      .filter(d => d.amount != null)
      .reduce((sum, d) => sum + (d.amount ?? 0), 0);
    return Math.max(0, this.agreedPrice - discountAmount);
  }

  /** Add client to booking */
  addClient(clientId: string): void {
    this.clientId = clientId;
    this.emit(new BookingCustomerAdded(this.id, clientId));
  }

  /** Remove client from booking */
  removeClient(): void {
    const previous = this.clientId;
    this.clientId = null;
    this.emit(new BookingCustomerRemoved(this.id, previous ?? ''));
  }

  /** Confirm the booking */
  confirm(): void {
    if (this.status !== 'pending') {
      throw new Error(`Cannot confirm booking in status: ${this.status}`);
    }
    this.status = 'confirmed';
    this.emit(new BookingConfirmed(this.id));
  }

  /** Cancel the booking */
  cancel(reason: string): void {
    if (this.status === 'completed' || this.status === 'cancelled') {
      throw new Error(`Cannot cancel booking in status: ${this.status}`);
    }
    this.status = 'cancelled';
    this.emit(new BookingCancelled(this.id, reason));
  }

  /** Complete the booking */
  complete(): void {
    if (this.status === 'completed' || this.status === 'cancelled') {
      throw new Error(`Cannot complete booking in status: ${this.status}`);
    }
    this.status = 'completed';
    this.emit(new BookingCompleted(this.id, this.getFinalPrice()));
  }

  /** Emit a domain event and add it to the events array */
  emit(event: { type: string; payload: Record<string, unknown> }): void {
    this.events.push(event);
  }

  /** Get domain events emitted during this aggregate's lifecycle */
  pullEvents(): { type: string; payload: Record<string, unknown> }[] {
    const events = [...this.events];
    this.events = [];
    return events;
  }

  /** Get events payload for outbox */
  getEventsPayload(): Record<string, any>[] {
    return this.pullEvents().map(e => e.payload);
  }
}
