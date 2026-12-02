import { Barber } from './barbers.domain';
import { BarberRepository } from './barbers-repository';

export class BarberReader implements BarberRepository {
  private barbers: Map<string, Barber> = new Map();

  async save(barber: Barber): Promise<void> {
    this.barbers.set(barber.id, barber);
  }

  async findById(id: string): Promise<Barber | null> {
    return this.barbers.get(id) ?? null;
  }

  async findByLocationId(locationId: string): Promise<Barber[]> {
    return Array.from(this.barbers.values())
      .filter(b => b.locationId === locationId);
  }

  async findActiveByLocationId(locationId: string): Promise<Barber[]> {
    return Array.from(this.barbers.values())
      .filter(b => b.locationId === locationId && b.isActive);
  }
}
