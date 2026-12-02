// Barbers Domain — Aggregate Root + Entities + Value Objects + Events
// T-2500b DDD refactor

import { uuidv7 } from '@fade/domain-shared';
import { DomainEvent } from '../../locations/domain/location.events';

export type { DomainEvent } from '../../locations/domain/location.events';

export interface BarberData {
  id: string;
  fullName: string;
  specialty: string | null;
  locationId: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/** Value object: barber name (validated) */
export type BarberName = {
  value: string;
  minLength: 2;
  maxLength: 30;
};

/** Value object: specialty area */
export type BarberSpecialty = {
  value: string;
  isRecognized: boolean;
};

/** Domain event: barber created */
export class BarberCreated extends DomainEvent {
  readonly type = 'barbers.created';
  readonly payload: Record<string, unknown>;
  constructor(
    public barberId: string,
    public fullName: string,
    public specialty: string | null,
    public locationId: string | null,
    public occurredAt: Date = new Date()
  ) {
    super({ aggregateId: barberId, occurredAt });
    this.payload = {
      barberId,
      fullName: fullName ?? '',
      specialty: specialty ?? '',
      locationId: locationId ?? '',
      occurredAt: occurredAt.toISOString(),
    };
  }
}

/** Domain event: barber updated */
export class BarberUpdated extends DomainEvent {
  readonly type = 'barbers.updated';
  readonly payload: Record<string, unknown>;
  constructor(
    public barberId: string,
    public changes: { fullName?: string; specialty?: string; isActive?: boolean },
    public occurredAt: Date = new Date()
  ) {
    super({ aggregateId: barberId, occurredAt });
    this.payload = {
      barberId,
      changes: {
        fullName: changes.fullName ?? '',
        specialty: changes.specialty ?? '',
        isActive: changes.isActive ?? false,
      },
      occurredAt: occurredAt.toISOString(),
    };
  }
}

/** Domain event: barber activated */
export class BarberActivated extends DomainEvent {
  readonly type = 'barbers.activated';
  readonly payload: Record<string, unknown>;
  constructor(
    public barberId: string,
    public occurredAt: Date = new Date()
  ) {
    super({ aggregateId: barberId, occurredAt });
    this.payload = {
      barberId,
      occurredAt: occurredAt.toISOString(),
    };
  }
}

/** Domain event: barber deactivated */
export class BarberDeactivated extends DomainEvent {
  readonly type = 'barbers.deactivated';
  readonly payload: Record<string, unknown>;
  constructor(
    public barberId: string,
    public occurredAt: Date = new Date()
  ) {
    super({ aggregateId: barberId, occurredAt });
    this.payload = {
      barberId,
      occurredAt: occurredAt.toISOString(),
    };
  }
}

/** Aggregate Root: Barber */
export class Barber {
  private events: DomainEvent[] = [];
  public createdAt: Date;

  constructor(
    public id: string,
    public fullName: string,
    public specialty: string | null = null,
    public locationId: string | null = null,
    public isActive: boolean = true,
    createdAt: Date = new Date()
  ) {
    this.id = id;
    this.fullName = fullName;
    this.specialty = specialty;
    this.locationId = locationId;
    this.isActive = isActive;
    this.createdAt = createdAt;
  }

  static create(params: { fullName: string; specialty?: string | null; locationId?: string | null }): Barber {
    const barber = new Barber(
      uuidv7(),
      params.fullName,
      params.specialty,
      params.locationId,
      true // always active on creation
    );
    barber.events.push(new BarberCreated(
      barber.id,
      barber.fullName,
      barber.specialty,
      barber.locationId
    ));
    return barber;
  }

  update(changes: { fullName?: string; specialty?: string; isActive?: boolean }): void {
    if (changes.fullName !== undefined) this.fullName = changes.fullName;
    if (changes.specialty !== undefined) this.specialty = changes.specialty;
    if (changes.isActive !== undefined) this.isActive = changes.isActive;
    this.events.push(new BarberUpdated(this.id, changes));
  }

  activate(): void {
    this.isActive = true;
    this.events.push(new BarberActivated(this.id));
  }

  deactivate(): void {
    this.isActive = false;
    this.events.push(new BarberDeactivated(this.id));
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
