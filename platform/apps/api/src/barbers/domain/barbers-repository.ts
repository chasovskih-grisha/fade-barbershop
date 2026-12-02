export interface BarberRepository {
  save(barber: import('./barbers.domain').Barber): Promise<void>;
  findById(id: string): Promise<import('./barbers.domain').Barber | null>;
  findByLocationId(locationId: string): Promise<import('./barbers.domain').Barber[]>;
  findActiveByLocationId(locationId: string): Promise<import('./barbers.domain').Barber[]>;
}
