export interface BookingRepository {
  save(booking: import('./booking.domain').Booking): Promise<void>;
  findById(id: string): Promise<import('./booking.domain').Booking | null>;
  findByBarberId(barberId: string): Promise<import('./booking.domain').Booking[]>;
  findByLocationId(locationId: string): Promise<import('./booking.domain').Booking[]>;
  findConfirmedByBarberId(barberId: string, date: Date): Promise<import('./booking.domain').Booking[]>;
}
