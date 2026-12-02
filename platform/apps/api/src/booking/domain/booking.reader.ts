import { Booking } from './booking.domain';
import { BookingRepository } from './booking-repository';

export class BookingReader implements BookingRepository {
  private bookings: Map<string, Booking> = new Map();

  async save(booking: Booking): Promise<void> {
    this.bookings.set(booking.id, booking);
  }

  async findById(id: string): Promise<Booking | null> {
    return this.bookings.get(id) ?? null;
  }

  async findByBarberId(barberId: string): Promise<Booking[]> {
    return Array.from(this.bookings.values())
      .filter(b => b.barberId === barberId);
  }

  async findByLocationId(locationId: string): Promise<Booking[]> {
    return Array.from(this.bookings.values())
      .filter(b => b.locationId === locationId);
  }

  async findConfirmedByBarberId(barberId: string, date: Date): Promise<Booking[]> {
    return Array.from(this.bookings.values())
      .filter(b => b.barberId === barberId && b.status === 'confirmed');
  }
}
